import { useCallback, useEffect, useRef, useState } from 'react';

const STEP_TONES = {
  nori: { freq: 293.66, type: 'triangle', dur: 0.14, noise: true },
  egg: { freq: 392.0, type: 'sine', dur: 0.16, noise: false },
  sauce: { freq: 440.0, type: 'sine', dur: 0.18, noise: true },
  rice: { freq: 523.25, type: 'triangle', dur: 0.15, noise: false },
  spam: { freq: 587.33, type: 'triangle', dur: 0.17, noise: true },
  wrap: { freq: 659.25, type: 'sine', dur: 0.24, noise: true },
};

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Tactile kitchen Web Audio synthesizer + optional user-initiated background song.
 * Gracefully degrades when AudioContext or audio playback is unavailable.
 */
export function useMusubiSound(musicUrl) {
  const [fxMuted, setFxMuted] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicError, setMusicError] = useState('');
  const ctxRef = useRef(null);
  const audioRef = useRef(null);

  const ensureCtx = useCallback(() => {
    if (fxMuted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume().catch(() => {});
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, [fxMuted]);

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
      }
      if (ctxRef.current && typeof ctxRef.current.close === 'function') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playNote = useCallback(
    (freq, type = 'sine', dur = 0.16, volume = 0.06, delay = 0) => {
      const ctx = ensureCtx();
      if (!ctx) return;
      try {
        const start = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      } catch {
        // Ignore restricted audio environments
      }
    },
    [ensureCtx],
  );

  const playCrispBrush = useCallback(
    (dur = 0.12) => {
      const ctx = ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const sampleRate = ctx.sampleRate || 44100;
        const len = Math.max(1, Math.floor(sampleRate * dur));
        const buffer = ctx.createBuffer(1, len, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i += 1) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1750, now);
        filter.Q.value = 1.6;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + dur);
      } catch {
        // Ignore restricted audio environments
      }
    },
    [ensureCtx],
  );

  const playStepSound = useCallback(
    (stepId) => {
      const tone = STEP_TONES[stepId] || { freq: 440, type: 'sine', dur: 0.14, noise: false };
      playNote(tone.freq, tone.type, tone.dur, 0.06);
      if (tone.noise && !prefersReducedMotion()) {
        playCrispBrush(0.11);
      }
    },
    [playCrispBrush, playNote],
  );

  const playKiss = useCallback(() => {
    playNote(523.25, 'sine', 0.11, 0.06, 0);
    playNote(659.25, 'sine', 0.14, 0.065, 0.07);
    playNote(783.99, 'triangle', 0.22, 0.06, 0.14);
  }, [playNote]);

  const playHint = useCallback(() => {
    playNote(329.63, 'sine', 0.12, 0.045, 0);
  }, [playNote]);

  const playCelebrate = useCallback(() => {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      playNote(freq, 'triangle', 0.26, 0.055, idx * 0.08);
    });
  }, [playNote]);

  const toggleFxMuted = useCallback(() => {
    setFxMuted((prev) => !prev);
  }, []);

  const toggleMusic = useCallback(async () => {
    const el = audioRef.current;
    if (!el || !musicUrl) return;
    setMusicError('');
    if (musicPlaying) {
      el.pause();
      setMusicPlaying(false);
      return;
    }
    try {
      await el.play();
      setMusicPlaying(true);
    } catch {
      setMusicPlaying(false);
      setMusicError('Hindi ma-play ang kanta sa browser na ito.');
    }
  }, [musicPlaying, musicUrl]);

  return {
    audioRef,
    fxMuted,
    toggleFxMuted,
    musicPlaying,
    musicError,
    toggleMusic,
    playStepSound,
    playKiss,
    playHint,
    playCelebrate,
  };
}
