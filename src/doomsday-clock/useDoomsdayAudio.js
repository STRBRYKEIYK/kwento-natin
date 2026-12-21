import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Clean dual-track real MP3 audio engine for The Doomsday Clock.
 * Zero synthesized Web Audio drones, oscillators, or fake sound effects.
 *
 * - Scene 1 (`isClockScene`): loops `clockTrackUrl` (doom-transition.mp3) at 1.0 volume.
 * - Scenes 2–10: pauses countdown track and loops `ambientTrackUrl` (clock-tick.mp3)
 *   at 0.42 volume (softer 0.28 on the warm ivory Letter).
 * - ON by default whenever `Audio` is supported and at least one track URL exists.
 * - Gracefully handles browser cold-load autoplay blocks by unlocking on the first
 *   pointerdown/keydown gesture outside the Sound toggle button.
 */
export function useDoomsdayAudio({
  clockTrackUrl = null,
  ambientTrackUrl = null,
  isClockScene = false,
  isLetterScene = false,
} = {}) {
  const hasTracks = Boolean(clockTrackUrl || ambientTrackUrl);
  const [supported] = useState(
    () => typeof window !== 'undefined' && typeof Audio !== 'undefined' && hasTracks,
  );
  const [enabled, setEnabled] = useState(
    () => typeof window !== 'undefined' && typeof Audio !== 'undefined' && hasTracks,
  );

  const clockAudioRef = useRef(null);
  const ambientAudioRef = useRef(null);
  const unlockCleanupRef = useRef(null);
  const enabledRef = useRef(enabled);
  const clockSceneRef = useRef(isClockScene);
  const letterSceneRef = useRef(isLetterScene);

  enabledRef.current = enabled;
  clockSceneRef.current = isClockScene;
  letterSceneRef.current = isLetterScene;

  const clearUnlockListeners = useCallback(() => {
    if (unlockCleanupRef.current) {
      unlockCleanupRef.current();
      unlockCleanupRef.current = null;
    }
  }, []);

  const pauseAll = useCallback(() => {
    clockAudioRef.current?.pause?.();
    ambientAudioRef.current?.pause?.();
  }, []);

  const attachUnlock = useCallback(
    retryPlay => {
      if (unlockCleanupRef.current || typeof window === 'undefined') return;
      const unlock = e => {
        if (!enabledRef.current) {
          clearUnlockListeners();
          return;
        }
        // Let clicks directly on the Sound button mute cleanly instead of re-starting playback.
        if (e?.target?.closest?.('.dc-sound-btn')) {
          clearUnlockListeners();
          return;
        }
        clearUnlockListeners();
        retryPlay();
      };
      window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
      window.addEventListener('keydown', unlock, { passive: true, capture: true });
      unlockCleanupRef.current = () => {
        window.removeEventListener('pointerdown', unlock, { capture: true });
        window.removeEventListener('keydown', unlock, { capture: true });
      };
    },
    [clearUnlockListeners],
  );

  const syncPlayback = useCallback(() => {
    const clockEl = clockAudioRef.current;
    const ambientEl = ambientAudioRef.current;
    const hidden = typeof document !== 'undefined' && document.hidden;

    if (!enabledRef.current || hidden) {
      clockEl?.pause?.();
      ambientEl?.pause?.();
      return;
    }

    const activeEl = clockSceneRef.current ? clockEl : ambientEl;
    const inactiveEl = clockSceneRef.current ? ambientEl : clockEl;

    if (inactiveEl && !inactiveEl.paused) {
      inactiveEl.pause?.();
    }

    if (ambientEl) {
      ambientEl.volume = letterSceneRef.current ? 0.28 : 0.42;
    }
    if (clockEl) {
      clockEl.volume = 1.0;
    }

    if (!activeEl) return;
    try {
      const result = activeEl.play?.();
      if (result && typeof result.then === 'function') {
        result
          .then(() => {
            clearUnlockListeners();
          })
          .catch(() => {
            if (enabledRef.current) {
              attachUnlock(syncPlayback);
            }
          });
      }
    } catch {
      if (enabledRef.current) {
        attachUnlock(syncPlayback);
      }
    }
  }, [attachUnlock, clearUnlockListeners]);

  // Initialize real HTMLAudio elements once per track URL.
  useEffect(() => {
    if (!supported || typeof Audio === 'undefined') return undefined;

    const clockEl = clockTrackUrl ? new Audio(clockTrackUrl) : null;
    if (clockEl) {
      clockEl.loop = true;
      clockEl.preload = 'auto';
      clockEl.volume = 1.0;
    }

    const ambientEl = ambientTrackUrl ? new Audio(ambientTrackUrl) : null;
    if (ambientEl) {
      ambientEl.loop = true;
      ambientEl.preload = 'auto';
      ambientEl.volume = letterSceneRef.current ? 0.28 : 0.42;
    }

    clockAudioRef.current = clockEl;
    ambientAudioRef.current = ambientEl;
    syncPlayback();

    return () => {
      clearUnlockListeners();
      clockEl?.pause?.();
      ambientEl?.pause?.();
      clockAudioRef.current = null;
      ambientAudioRef.current = null;
    };
  }, [supported, clockTrackUrl, ambientTrackUrl, clearUnlockListeners, syncPlayback]);

  // React to enable/mute toggles and scene transitions (Scene 1 clock tick ↔ Scenes 2–10 atmosphere).
  useEffect(() => {
    syncPlayback();
  }, [enabled, isClockScene, isLetterScene, syncPlayback]);

  // Automatically pause when the tab is hidden; resume when visible again if enabled.
  useEffect(() => {
    if (!supported) return undefined;
    const onVisibility = () => {
      syncPlayback();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [supported, syncPlayback]);

  const toggle = useCallback(() => {
    setEnabled(prev => {
      const next = !prev;
      enabledRef.current = next;
      if (!next) {
        clearUnlockListeners();
        pauseAll();
      } else {
        syncPlayback();
      }
      return next;
    });
  }, [clearUnlockListeners, pauseAll, syncPlayback]);

  return {
    enabled,
    supported,
    toggle,
  };
}
