import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../media.js';

const SOUNDTRACK_PATH = '/assets/sa-wakas/ikaw-at-ako.mp3';

export function useSaWakasSound() {
  const [muted, setMuted] = useState(true);
  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);

  const ensureAudio = useCallback(() => {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!audioRef.current) {
      const audio = new Audio(mediaUrl(SOUNDTRACK_PATH));
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.0;
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const fadeTo = useCallback((targetVolume) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    const step = targetVolume > audio.volume ? 0.04 : -0.06;
    fadeTimerRef.current = setInterval(() => {
      if (!audioRef.current) {
        clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
        return;
      }
      const next = audioRef.current.volume + step;
      if ((step > 0 && next >= targetVolume) || (step < 0 && next <= targetVolume)) {
        audioRef.current.volume = Math.max(0, Math.min(1, targetVolume));
        clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
        if (targetVolume === 0) {
          audioRef.current.pause();
        }
      } else {
        audioRef.current.volume = Math.max(0, Math.min(1, next));
      }
    }, 60);
  }, []);

  // Starts playback directly from the envelope-open user gesture
  const startMusic = useCallback(() => {
    const audio = ensureAudio();
    if (!audio) return;
    try {
      const playPromise = audio.play();
      setMuted(false);
      fadeTo(0.45);
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setMuted(true);
        });
      }
    } catch {
      setMuted(true);
    }
  }, [ensureAudio, fadeTo]);

  const toggleMute = useCallback(() => {
    const audio = ensureAudio();
    if (!audio) return;
    if (muted) {
      try {
        const playPromise = audio.play();
        setMuted(false);
        fadeTo(0.45);
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            setMuted(true);
          });
        }
      } catch {
        setMuted(true);
      }
    } else {
      setMuted(true);
      fadeTo(0);
    }
  }, [ensureAudio, fadeTo, muted]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      if (audioRef.current) {
        try {
          audioRef.current.pause();
        } catch {
          // Ignore jsdom pause errors
        }
        audioRef.current = null;
      }
    };
  }, []);

  // Kept as a no-op so callers stay clean while the acoustic guitar soundtrack plays uninterrupted
  const playPaperUnfold = useCallback(() => {}, []);

  return {
    muted,
    startMusic,
    toggleMute,
    playPaperUnfold,
  };
}
