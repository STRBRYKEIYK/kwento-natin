import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEV_PREVIEW_PRESETS, TARGET_TIMESTAMP_MS } from '../config/experienceConfig.js';
import { computeCountdown } from '../state/experienceStateMachine.js';

function getInitialDevPreset() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return 'live';
  const param = new URLSearchParams(window.location.search).get('preview');
  const match = DEV_PREVIEW_PRESETS.find(item => item.id === param);
  return match ? match.id : 'live';
}

/**
 * Absolute Philippine Standard Time countdown engine.
 * - Anchors strictly to TARGET_TIMESTAMP_MS (`2027-01-01T00:00:00+08:00`).
 * - Optionally calculates a server offset from `/date/api/doomsday-clock/time`
 *   using monotonic `performance.now()` so suspended tabs never drift.
 * - Reconciles immediately on visibilitychange, pageshow, and online events.
 * - In development builds only, supports smooth simulated preview timestamps
 *   that never affect production builds.
 */
export function useCountdownEngine() {
  const [devPresetId, setDevPresetIdState] = useState(getInitialDevPreset);
  const devAnchorRef = useRef(null);
  const serverAnchorRef = useRef(null);

  const [timeSource, setTimeSource] = useState('device');
  const [nowMs, setNowMs] = useState(() => {
    if (import.meta.env.DEV) {
      const preset = DEV_PREVIEW_PRESETS.find(item => item.id === getInitialDevPreset());
      if (preset?.iso) {
        const base = Date.parse(preset.iso);
        devAnchorRef.current = { baseMs: base, startedPerf: performance.now() };
        return base;
      }
    }
    return Date.now();
  });

  const getCurrentMs = useCallback(() => {
    if (import.meta.env.DEV && devAnchorRef.current) {
      return devAnchorRef.current.baseMs + Math.max(0, performance.now() - devAnchorRef.current.startedPerf);
    }
    if (serverAnchorRef.current) {
      return serverAnchorRef.current.serverNow + Math.max(0, performance.now() - serverAnchorRef.current.monotonic);
    }
    return Date.now();
  }, []);

  const setDevPreset = useCallback(presetId => {
    if (!import.meta.env.DEV) return;
    const preset = DEV_PREVIEW_PRESETS.find(item => item.id === presetId) || DEV_PREVIEW_PRESETS[0];
    setDevPresetIdState(preset.id);
    if (preset.iso) {
      const base = Date.parse(preset.iso);
      devAnchorRef.current = { baseMs: base, startedPerf: performance.now() };
      setNowMs(base);
    } else {
      devAnchorRef.current = null;
      setNowMs(serverAnchorRef.current
        ? serverAnchorRef.current.serverNow + Math.max(0, performance.now() - serverAnchorRef.current.monotonic)
        : Date.now());
    }
  }, []);

  useEffect(() => {
    let disposed = false;
    let activeRequest = null;

    const refresh = () => {
      if (!disposed) setNowMs(getCurrentMs());
    };

    const syncServerTime = async () => {
      if (import.meta.env.DEV && devAnchorRef.current) return;
      if (typeof fetch !== 'function') return;
      activeRequest?.abort();
      const controller = new AbortController();
      activeRequest = controller;
      const timeout = window.setTimeout(() => controller.abort(), 5000);
      const started = performance.now();
      try {
        const res = await fetch('/date/api/doomsday-clock/time', {
          cache: 'no-store',
          signal: controller.signal,
        });
        const data = res.ok ? await res.json() : null;
        const ended = performance.now();
        if (!disposed && !controller.signal.aborted && Number.isFinite(data?.now) && ended - started < 5000) {
          serverAnchorRef.current = {
            serverNow: data.now + (ended - started) / 2,
            monotonic: ended,
          };
          setTimeSource('server');
        }
      } catch {
        // Offline or local dev: keep device clock gracefully.
      } finally {
        window.clearTimeout(timeout);
        refresh();
      }
    };

    const onResume = () => {
      if (document.visibilityState !== 'hidden') {
        refresh();
        void syncServerTime();
      }
    };

    const onOffline = () => {
      activeRequest?.abort();
      refresh();
    };

    // Tick every 250ms so 10→0 transitions feel crisp without busy work.
    const ticker = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') refresh();
    }, 250);

    const calibration = window.setInterval(() => {
      if (document.visibilityState !== 'hidden' && navigator.onLine !== false) {
        void syncServerTime();
      }
    }, 300_000);

    document.addEventListener('visibilitychange', onResume);
    window.addEventListener('online', onResume);
    window.addEventListener('offline', onOffline);
    window.addEventListener('pageshow', onResume);

    void syncServerTime();

    return () => {
      disposed = true;
      activeRequest?.abort();
      window.clearInterval(ticker);
      window.clearInterval(calibration);
      document.removeEventListener('visibilitychange', onResume);
      window.removeEventListener('online', onResume);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('pageshow', onResume);
    };
  }, [getCurrentMs]);

  const countdown = useMemo(() => computeCountdown(nowMs, TARGET_TIMESTAMP_MS), [nowMs]);

  return {
    nowMs,
    countdown,
    timeSource: import.meta.env.DEV && devPresetId !== 'live' ? 'preview' : timeSource,
    isDevPreviewAvailable: Boolean(import.meta.env.DEV),
    devPresetId: import.meta.env.DEV ? devPresetId : 'live',
    setDevPreset,
  };
}
