import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../media.js';

export const UKAY_UKAY_BGM = {
  src: mediaUrl('/assets/ukay-ukay/bgm.mp3'),
  title: 'Kundi Makita Ka',
};

/**
 * Looping background soundtrack for Ang Ukay-Ukay ni Chico.
 * Attempts immediate autoplay on open. If a browser blocks cold autoplay,
 * it seamlessly starts on the very first tap, click, or keypress anywhere on
 * the page (unless the user explicitly tapped the music button to pause).
 */
export function useUkayUkayAudio() {
  const audioRef = useRef(null);
  const requestRef = useRef(0);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [needsUnlock, setNeedsUnlock] = useState(false);
  const [muted, setMuted] = useState(false);

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const track = new Audio(UKAY_UKAY_BGM.src);
      track.loop = true;
      track.preload = 'auto';
      track.volume = 0.42;
      track.onplaying = () => {
        setPlaying(true);
        setNeedsUnlock(false);
        setMuted(false);
      };
      track.onpause = () => {
        setPlaying(false);
      };
      track.onerror = () => {
        setPlaying(false);
        setNeedsUnlock(false);
      };
      audioRef.current = track;
    }
    return audioRef.current;
  }, []);

  const attemptPlay = useCallback(async () => {
    const track = ensureAudio();
    const request = ++requestRef.current;
    try {
      await track.play();
      if (request !== requestRef.current) return false;
      setPlaying(true);
      setNeedsUnlock(false);
      setMuted(false);
      return true;
    } catch {
      if (request === requestRef.current) {
        setPlaying(false);
        if (!userPausedRef.current) {
          setNeedsUnlock(true);
        }
      }
      return false;
    }
  }, [ensureAudio]);

  // Immediate autoplay attempt on mount + seamless first-interaction unlock
  useEffect(() => {
    let unlocked = false;
    let listenersAttached = false;

    const removeUnlockListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener('pointerdown', handleFirstGesture, true);
      window.removeEventListener('touchstart', handleFirstGesture, true);
      window.removeEventListener('keydown', handleFirstGesture, true);
    };

    const handleFirstGesture = event => {
      if (unlocked || userPausedRef.current) {
        removeUnlockListeners();
        return;
      }
      // Let the explicit music toggle button handle its own click without double-toggling.
      if (event?.target?.closest?.('.uk-bgm-btn')) return;
      unlocked = true;
      removeUnlockListeners();
      void attemptPlay();
    };

    const attachUnlockListeners = () => {
      if (listenersAttached || userPausedRef.current) return;
      listenersAttached = true;
      window.addEventListener('pointerdown', handleFirstGesture, true);
      window.addEventListener('touchstart', handleFirstGesture, true);
      window.addEventListener('keydown', handleFirstGesture, true);
    };

    void attemptPlay().then(ok => {
      if (ok) {
        unlocked = true;
        removeUnlockListeners();
      } else if (!userPausedRef.current) {
        attachUnlockListeners();
      }
    });

    return () => {
      unlocked = true;
      removeUnlockListeners();
      requestRef.current += 1;
      const track = audioRef.current;
      if (track) {
        track.onplaying = null;
        track.onpause = null;
        track.onerror = null;
        try {
          track.pause();
          track.removeAttribute('src');
          track.load?.();
        } catch {
          // Safe cleanup in restricted or JSDOM environments.
        }
        audioRef.current = null;
      }
    };
  }, [attemptPlay]);

  const toggle = useCallback(async () => {
    const track = audioRef.current;
    if (playing || (track && !track.paused)) {
      userPausedRef.current = true;
      requestRef.current += 1;
      try {
        track?.pause();
      } catch {
        // Ignore pause errors.
      }
      setPlaying(false);
      setNeedsUnlock(false);
      setMuted(true);
      return false;
    }
    userPausedRef.current = false;
    setMuted(false);
    return attemptPlay();
  }, [attemptPlay, playing]);

  return {
    playing,
    needsUnlock,
    muted,
    toggle,
  };
}
