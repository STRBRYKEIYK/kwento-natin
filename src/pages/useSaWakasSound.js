import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../media.js';

const SOUNDTRACK_PATH = '/assets/sa-wakas/ikaw-at-ako.mp3';

export function useSaWakasSound() {
  // User-initiated mute preference (false = wants music playing)
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const userMutedRef = useRef(false);

  const ensureAudio = useCallback(() => {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!audioRef.current) {
      const audio = new Audio(mediaUrl(SOUNDTRACK_PATH));
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.2;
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
    const step = targetVolume > audio.volume ? 0.06 : -0.08;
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
          setPlaying(false);
        }
      } else {
        audioRef.current.volume = Math.max(0, Math.min(1, next));
      }
    }, 55);
  }, []);

  const startMusic = useCallback(() => {
    if (userMutedRef.current) return;
    const audio = ensureAudio();
    if (!audio) return;
    if (!audio.paused) {
      setPlaying(true);
      setMuted(false);
      return;
    }
    try {
      audio.volume = Math.max(audio.volume, 0.2);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!userMutedRef.current) {
              setPlaying(true);
              setMuted(false);
              fadeTo(0.65);
            }
          })
          .catch(() => {
            // Browser blocked autoplay before user gesture; global listener will start it on first tap
            setPlaying(false);
          });
      } else {
        setPlaying(true);
        setMuted(false);
        fadeTo(0.65);
      }
    } catch {
      setPlaying(false);
    }
  }, [ensureAudio, fadeTo]);

  // Try immediate autoplay AND unlock on the very first user gesture anywhere on the page
  useEffect(() => {
    startMusic();
    const unlockOnGesture = () => {
      if (!userMutedRef.current) {
        startMusic();
      }
    };
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, [startMusic]);

  const toggleMute = useCallback(() => {
    const audio = ensureAudio();
    if (!audio) return;
    if (muted || !playing) {
      userMutedRef.current = false;
      setMuted(false);
      startMusic();
    } else {
      userMutedRef.current = true;
      setMuted(true);
      fadeTo(0);
    }
  }, [ensureAudio, fadeTo, muted, playing, startMusic]);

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

  const playPaperUnfold = useCallback(() => {}, []);

  return {
    muted: muted || !playing,
    playing,
    startMusic,
    toggleMute,
    playPaperUnfold,
  };
}
