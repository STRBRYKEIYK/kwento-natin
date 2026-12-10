import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../media.js';

export const SA_WAKAS_PLAYLIST = [
  {
    id: 'ikaw-at-ako',
    title: 'IKAW AT AKO',
    artist: 'JOHNOY DANAO',
    path: '/assets/sa-wakas/ikaw-at-ako.mp3',
  },
  {
    id: 'the-wedding-song',
    title: 'THE WEDDING SONG',
    artist: 'ANGUS & JULIA STONE',
    path: '/assets/sa-wakas/the-wedding-song.mp3',
  },
  {
    id: 'bawat-daan',
    title: 'BAWAT DAAN',
    artist: 'EBE DANCEL',
    path: '/assets/sa-wakas/bawat-daan.mp3',
  },
];

export function useSaWakasSound() {
  // User-initiated mute preference (false = wants music playing)
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);

  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const userMutedRef = useRef(false);
  const trackIndexRef = useRef(0);
  const playTrackRef = useRef(null);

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

  const ensureAudio = useCallback(() => {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!audioRef.current) {
      const initialTrack = SA_WAKAS_PLAYLIST[trackIndexRef.current] || SA_WAKAS_PLAYLIST[0];
      const audio = new Audio(mediaUrl(initialTrack.path));
      audio.loop = false;
      audio.preload = 'auto';
      audio.volume = 0.2;
      audio.addEventListener('ended', () => {
        if (userMutedRef.current) return;
        const nextIdx = (trackIndexRef.current + 1) % SA_WAKAS_PLAYLIST.length;
        if (typeof playTrackRef.current === 'function') {
          playTrackRef.current(nextIdx);
        }
      });
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const attemptPlay = useCallback(
    (audio) => {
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
    },
    [fadeTo],
  );

  const startMusic = useCallback(() => {
    if (userMutedRef.current) return;
    const audio = ensureAudio();
    if (!audio) return;
    if (!audio.paused) {
      setPlaying(true);
      setMuted(false);
      return;
    }
    attemptPlay(audio);
  }, [attemptPlay, ensureAudio]);

  const selectTrack = useCallback(
    (index) => {
      const safeIndex =
        ((index % SA_WAKAS_PLAYLIST.length) + SA_WAKAS_PLAYLIST.length) % SA_WAKAS_PLAYLIST.length;
      trackIndexRef.current = safeIndex;
      setTrackIndex(safeIndex);
      userMutedRef.current = false;
      setMuted(false);

      const audio = ensureAudio();
      if (!audio) return;

      const track = SA_WAKAS_PLAYLIST[safeIndex];
      try {
        audio.pause();
        audio.src = mediaUrl(track.path);
        if (typeof audio.load === 'function') {
          audio.load();
        }
        audio.volume = 0.2;
      } catch {
        // Ignore jsdom media load errors
      }
      attemptPlay(audio);
    },
    [attemptPlay, ensureAudio],
  );

  useEffect(() => {
    playTrackRef.current = selectTrack;
  }, [selectTrack]);

  const nextTrack = useCallback(() => {
    selectTrack((trackIndexRef.current + 1) % SA_WAKAS_PLAYLIST.length);
  }, [selectTrack]);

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
    tracks: SA_WAKAS_PLAYLIST,
    trackIndex,
    currentTrack: SA_WAKAS_PLAYLIST[trackIndex] || SA_WAKAS_PLAYLIST[0],
    startMusic,
    toggleMute,
    selectTrack,
    nextTrack,
    playPaperUnfold,
  };
}
