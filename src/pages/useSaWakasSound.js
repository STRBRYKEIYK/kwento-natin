import { useCallback, useEffect, useRef, useState } from 'react';

function createPaperNoiseBuffer(ctx, durationSec) {
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.12 * white) / 1.12;
    data[i] = last * 1.85;
  }
  return buffer;
}

// Gentle felt-piano style warm progression (Cmaj9 -> Am7 -> Fmaj7 -> G6)
const LETTER_CHORDS = [
  [130.81, 196.0, 246.94, 293.66],
  [110.0, 164.81, 196.0, 261.63],
  [174.61, 220.0, 261.63, 329.63],
  [196.0, 246.94, 293.66, 329.63],
];

export function useSaWakasSound() {
  // Always muted by default — recipient explicitly initiates sound
  const [muted, setMuted] = useState(true);
  const ctxRef = useRef(null);
  const timerRef = useRef(null);
  const chordIdxRef = useRef(0);
  const mutedRef = useRef(true);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const ensureContext = useCallback(() => {
    if (mutedRef.current || typeof window === 'undefined') return null;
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
  }, []);

  const playWarmChord = useCallback((ctx, notes) => {
    try {
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.028, now + 1.4);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 6.2);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, now);

      filter.connect(master);
      master.connect(ctx.destination);

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        const voiceGain = ctx.createGain();
        voiceGain.gain.setValueAtTime(0.22 / (idx * 0.25 + 1), now);
        osc.connect(voiceGain);
        voiceGain.connect(filter);
        osc.start(now + idx * 0.11);
        osc.stop(now + 6.3);
      });
    } catch {
      // Ignore Web Audio failures gracefully
    }
  }, []);

  useEffect(() => {
    if (muted) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return undefined;
    }

    const ctx = ensureContext();
    if (!ctx) return undefined;

    const triggerNext = () => {
      if (mutedRef.current || !ctxRef.current) return;
      const notes = LETTER_CHORDS[chordIdxRef.current % LETTER_CHORDS.length];
      chordIdxRef.current += 1;
      playWarmChord(ctxRef.current, notes);
    };

    triggerNext();
    timerRef.current = setInterval(triggerNext, 6000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [muted, ensureContext, playWarmChord]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (ctxRef.current && typeof ctxRef.current.close === 'function') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playPaperUnfold = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const source = ctx.createBufferSource();
      source.buffer = createPaperNoiseBuffer(ctx, 0.26);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(920, now);
      filter.frequency.exponentialRampToValueAtTime(1700, now + 0.1);
      filter.frequency.exponentialRampToValueAtTime(580, now + 0.25);
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.27);
    } catch {
      // Ignore
    }
  }, [ensureContext]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  return {
    muted,
    toggleMute,
    playPaperUnfold,
  };
}
