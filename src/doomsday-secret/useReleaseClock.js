import { useCallback, useEffect, useRef, useState } from 'react';
import { API_STATUS_URL, UNLOCK_MS, computeRemaining } from './public-config.js';

export function useReleaseClock() {
  const [state, setState] = useState(() => ({
    status: 'checking', // 'checking' | 'locked' | 'ready' | 'unverified'
    verifyingBoundary: false,
    unlockAtMs: UNLOCK_MS,
    nowMs: Date.now(),
    remaining: computeRemaining(UNLOCK_MS, Date.now()),
  }));

  const anchorRef = useRef(null); // { serverNowMs, monotonicMs, unlockAtMs }
  const statusRef = useRef('checking');
  const activeAbortRef = useRef(null);
  const syncInFlightRef = useRef(false);
  const disposedRef = useRef(false);
  const boundaryRequestedRef = useRef(false);
  const nearTimerRef = useRef(null);

  const updateStatus = useCallback(next => {
    statusRef.current = next;
  }, []);

  const sync = useCallback(
    async ({ fromBoundary = false } = {}) => {
      if (disposedRef.current) return;
      if (fromBoundary && syncInFlightRef.current) return;

      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;
      syncInFlightRef.current = true;

      if (fromBoundary) {
        setState(prev => ({ ...prev, verifyingBoundary: true }));
      }

      const timeout = setTimeout(() => controller.abort(), 8000);
      const started = performance.now();

      try {
        const response = await fetch(API_STATUS_URL, {
          method: 'GET',
          cache: 'no-store',
          credentials: 'same-origin',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`status_${response.status}`);
        const data = await response.json();
        const ended = performance.now();
        if (disposedRef.current || controller.signal.aborted) return;

        if (
          !data?.ok ||
          !Number.isFinite(data.serverNowMs) ||
          !Number.isFinite(data.unlockAtMs) ||
          (data.phase !== 'locked' && data.phase !== 'ready')
        ) {
          throw new Error('invalid_status_payload');
        }

        const rtt = Math.max(0, ended - started);
        const estimatedNow = data.serverNowMs + rtt / 2;
        anchorRef.current = {
          serverNowMs: estimatedNow,
          monotonicMs: ended,
          unlockAtMs: data.unlockAtMs,
        };

        const nextStatus = data.phase === 'ready' ? 'ready' : 'locked';
        updateStatus(nextStatus);
        if (nextStatus === 'ready') {
          boundaryRequestedRef.current = true;
        }

        setState({
          status: nextStatus,
          verifyingBoundary: false,
          unlockAtMs: data.unlockAtMs,
          nowMs: estimatedNow,
          remaining: computeRemaining(data.unlockAtMs, estimatedNow),
        });
      } catch (error) {
        if (disposedRef.current || error?.name === 'AbortError') return;
        updateStatus('unverified');
        setState(prev => ({
          ...prev,
          status: 'unverified',
          verifyingBoundary: false,
        }));
      } finally {
        clearTimeout(timeout);
        if (activeAbortRef.current === controller) {
          activeAbortRef.current = null;
          syncInFlightRef.current = false;
        }
      }
    },
    [updateStatus],
  );

  const forceLocked = useCallback(
    (serverNowMs, unlockAtMs) => {
      const target = Number.isFinite(unlockAtMs) ? unlockAtMs : UNLOCK_MS;
      const now = Number.isFinite(serverNowMs) ? serverNowMs : target - 1000;
      anchorRef.current = {
        serverNowMs: now,
        monotonicMs: performance.now(),
        unlockAtMs: target,
      };
      boundaryRequestedRef.current = false;
      updateStatus('locked');
      setState({
        status: 'locked',
        verifyingBoundary: false,
        unlockAtMs: target,
        nowMs: now,
        remaining: computeRemaining(target, now),
      });
    },
    [updateStatus],
  );

  useEffect(() => {
    disposedRef.current = false;

    const tick = () => {
      if (disposedRef.current || document.visibilityState === 'hidden') return;
      const anchor = anchorRef.current;
      if (!anchor) return;
      const estimatedNow = anchor.serverNowMs + Math.max(0, performance.now() - anchor.monotonicMs);
      const remaining = computeRemaining(anchor.unlockAtMs, estimatedNow);

      setState(prev => {
        if (prev.status === 'ready') {
          return prev.remaining.totalSeconds === 0 ? prev : { ...prev, nowMs: estimatedNow, remaining };
        }
        return {
          ...prev,
          nowMs: estimatedNow,
          remaining,
          verifyingBoundary: remaining.totalSeconds === 0 && prev.status === 'locked' ? true : prev.verifyingBoundary,
        };
      });

      // Never auto-enable the button locally: request authoritative server verification at zero.
      if (
        remaining.totalSeconds === 0 &&
        statusRef.current === 'locked' &&
        !boundaryRequestedRef.current
      ) {
        boundaryRequestedRef.current = true;
        void sync({ fromBoundary: true });
      }

      // Schedule tighter calibration as release approaches (within 60s).
      if (
        remaining.totalSeconds > 0 &&
        remaining.totalSeconds <= 60 &&
        statusRef.current === 'locked' &&
        !nearTimerRef.current
      ) {
        nearTimerRef.current = setTimeout(() => {
          nearTimerRef.current = null;
          if (!disposedRef.current && statusRef.current === 'locked') {
            void sync();
          }
        }, 15000);
      }
    };

    const resume = () => {
      if (document.visibilityState !== 'hidden') {
        boundaryRequestedRef.current = false;
        void sync();
      }
    };

    const onOffline = () => {
      activeAbortRef.current?.abort();
      if (statusRef.current !== 'ready') {
        updateStatus('unverified');
        setState(prev => ({ ...prev, status: 'unverified', verifyingBoundary: false }));
      }
    };

    const ticker = setInterval(tick, 1000);
    const periodicSync = setInterval(() => {
      if (document.visibilityState !== 'hidden' && navigator.onLine !== false) {
        void sync();
      }
    }, 300000);

    document.addEventListener('visibilitychange', resume);
    window.addEventListener('online', resume);
    window.addEventListener('offline', onOffline);
    window.addEventListener('pageshow', resume);

    void sync();

    return () => {
      disposedRef.current = true;
      activeAbortRef.current?.abort();
      clearInterval(ticker);
      clearInterval(periodicSync);
      if (nearTimerRef.current) {
        clearTimeout(nearTimerRef.current);
        nearTimerRef.current = null;
      }
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('online', resume);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('pageshow', resume);
    };
  }, [sync, updateStatus]);

  const recheck = useCallback(() => {
    boundaryRequestedRef.current = false;
    updateStatus('checking');
    setState(prev => ({ ...prev, status: 'checking', verifyingBoundary: false }));
    void sync();
  }, [sync, updateStatus]);

  return {
    ...state,
    recheck,
    forceLocked,
  };
}
