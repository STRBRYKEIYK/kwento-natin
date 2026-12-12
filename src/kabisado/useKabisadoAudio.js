import { useCallback, useEffect, useRef, useState } from 'react';
import { KABISADO_META } from './content/scenes.js';

/**
 * Single-element user-initiated HTML5 audio controller for Kabisado.
 * - Never autoplays before explicit user interaction.
 * - Supports silent mode and graceful fallback if audio fails to load or play.
 * - Exposes normalized progress (0..1) for optional cue sync, plus seekToFraction().
 */
export function useKabisadoAudio({ onProgress } = {}) {
  const audioRef = useRef(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  const [mode, setMode] = useState('idle'); // 'idle' | 'audio' | 'silent'
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [error, setError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(212); // ~03:32 fallback until metadata loads

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return undefined;

    const handleLoaded = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
      }
      setError(false);
    };

    const handleTimeUpdate = () => {
      const t = el.currentTime || 0;
      const d = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 212;
      setCurrentTime(t);
      setDuration(d);
      if (typeof onProgressRef.current === 'function') {
        onProgressRef.current(Math.max(0, Math.min(1, t / d)), t, d);
      }
    };

    const handlePlay = () => {
      setPlaying(true);
      setEnded(false);
    };

    const handlePause = () => {
      setPlaying(false);
    };

    const handleEnded = () => {
      setPlaying(false);
      setEnded(true);
    };

    const handleError = () => {
      setPlaying(false);
      setError(true);
    };

    el.addEventListener('loadedmetadata', handleLoaded);
    el.addEventListener('timeupdate', handleTimeUpdate);
    el.addEventListener('play', handlePlay);
    el.addEventListener('pause', handlePause);
    el.addEventListener('ended', handleEnded);
    el.addEventListener('error', handleError);

    return () => {
      el.removeEventListener('loadedmetadata', handleLoaded);
      el.removeEventListener('timeupdate', handleTimeUpdate);
      el.removeEventListener('play', handlePlay);
      el.removeEventListener('pause', handlePause);
      el.removeEventListener('ended', handleEnded);
      el.removeEventListener('error', handleError);
    };
  }, []);

  const startWithAudio = useCallback(async (initialFraction = 0) => {
    setMode('audio');
    setMuted(false);
    setEnded(false);
    const el = audioRef.current;
    if (!el) return false;
    try {
      el.muted = false;
      el.volume = 0.78;
      if (Number.isFinite(el.duration) && el.duration > 0 && initialFraction >= 0) {
        el.currentTime = Math.max(0, Math.min(el.duration - 0.5, initialFraction * el.duration));
      } else if (initialFraction === 0) {
        el.currentTime = 0;
      }
      const p = el.play();
      if (p && typeof p.then === 'function') {
        await p;
      }
      setPlaying(true);
      setError(false);
      return true;
    } catch {
      // Blocked autoplay or media error: never block the gift
      setPlaying(false);
      return false;
    }
  }, []);

  const startSilent = useCallback(() => {
    setMode('silent');
    const el = audioRef.current;
    if (el) {
      try {
        el.pause();
      } catch {
        // Ignore jsdom pause errors
      }
    }
    setPlaying(false);
  }, []);

  const togglePlay = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;
    if (mode === 'silent' || mode === 'idle') {
      await startWithAudio(currentTime / Math.max(1, duration));
      return;
    }
    if (el.paused || ended) {
      try {
        if (ended) el.currentTime = 0;
        const p = el.play();
        if (p && typeof p.then === 'function') await p;
        setPlaying(true);
        setEnded(false);
      } catch {
        setPlaying(false);
      }
    } else {
      try {
        el.pause();
      } catch {
        // Ignore jsdom pause errors
      }
      setPlaying(false);
    }
  }, [currentTime, duration, ended, mode, startWithAudio]);

  const toggleMute = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    setMuted(next);
  }, [muted]);

  const seekToFraction = useCallback((fraction) => {
    const el = audioRef.current;
    if (!el || mode !== 'audio') return;
    const clamped = Math.max(0, Math.min(0.99, fraction));
    const d = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration;
    try {
      el.currentTime = clamped * d;
      setCurrentTime(clamped * d);
      setEnded(false);
    } catch {
      // Ignore seek errors before metadata loads
    }
  }, [duration, mode]);

  const pausedForVideoRef = useRef(false);

  const pauseForVideo = useCallback(() => {
    const el = audioRef.current;
    if (!el || el.paused) return;
    pausedForVideoRef.current = true;
    try {
      el.pause();
    } catch {
      // Ignore jsdom pause errors
    }
    setPlaying(false);
  }, []);

  const resumeAfterVideo = useCallback(async () => {
    if (!pausedForVideoRef.current) return;
    pausedForVideoRef.current = false;
    const el = audioRef.current;
    if (!el || mode !== 'audio') return;
    try {
      const p = el.play();
      if (p && typeof p.then === 'function') await p;
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }, [mode]);

  const resetAudio = useCallback(() => {
    pausedForVideoRef.current = false;
    const el = audioRef.current;
    if (el) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
        // Ignore jsdom media errors
      }
    }
    setPlaying(false);
    setEnded(false);
    setCurrentTime(0);
    setMode('idle');
  }, []);

  const progress = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;

  return {
    audioRef,
    src: KABISADO_META.audioSrc,
    mode,
    playing,
    muted,
    ended,
    error,
    currentTime,
    duration,
    progress,
    startWithAudio,
    startSilent,
    togglePlay,
    toggleMute,
    seekToFraction,
    pauseForVideo,
    resumeAfterVideo,
    resetAudio,
  };
}
