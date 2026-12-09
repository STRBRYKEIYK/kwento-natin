import { useCallback, useEffect, useRef, useState } from 'react';

function createPaperNoiseBuffer(ctx, durationSec) {
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.14 * white) / 1.14;
    data[i] = last * 2.0;
  }
  return buffer;
}

// Gentle warm Rhodes / acoustic chord progression (Fmaj7 -> Dm7 -> Bbmaj7 -> C6)
const AMBIENT_CHORDS = [
  [174.61, 220.0, 261.63, 329.63],
  [146.83, 220.0, 261.63, 349.23],
  [116.54, 174.61, 220.0, 293.66],
  [130.81, 196.0, 220.0, 261.63],
];

export function useUnfinishedSound() {
  // Muted by default as requested
  const [muted, setMuted] = useState(true);
  const ctxRef = useRef(null);
  const loopTimerRef = useRef(null);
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
      master.gain.linearRampToValueAtTime(0.032, now + 1.2);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 5.6);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(760, now);

      filter.connect(master);
      master.connect(ctx.destination);

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        const voiceGain = ctx.createGain();
        voiceGain.gain.setValueAtTime(0.24 / (idx * 0.25 + 1), now);
        osc.connect(voiceGain);
        voiceGain.connect(filter);
        osc.start(now + idx * 0.08);
        osc.stop(now + 5.7);
      });
    } catch {
      // Ignore Web Audio errors
    }
  }, []);

  useEffect(() => {
    if (muted) {
      if (loopTimerRef.current) {
        clearInterval(loopTimerRef.current);
        loopTimerRef.current = null;
      }
      return undefined;
    }

    const ctx = ensureContext();
    if (!ctx) return undefined;

    const triggerNext = () => {
      if (mutedRef.current || !ctxRef.current) return;
      const notes = AMBIENT_CHORDS[chordIdxRef.current % AMBIENT_CHORDS.length];
      chordIdxRef.current += 1;
      playWarmChord(ctxRef.current, notes);
    };

    triggerNext();
    loopTimerRef.current = setInterval(triggerNext, 5400);

    return () => {
      if (loopTimerRef.current) {
        clearInterval(loopTimerRef.current);
        loopTimerRef.current = null;
      }
    };
  }, [muted, ensureContext, playWarmChord]);

  useEffect(() => {
    return () => {
      if (loopTimerRef.current) clearInterval(loopTimerRef.current);
      if (ctxRef.current && typeof ctxRef.current.close === 'function') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playPageTurn = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const source = ctx.createBufferSource();
      source.buffer = createPaperNoiseBuffer(ctx, 0.22);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1050, now);
      filter.frequency.exponentialRampToValueAtTime(1950, now + 0.09);
      filter.frequency.exponentialRampToValueAtTime(640, now + 0.21);
      filter.Q.value = 1.3;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.23);
    } catch {
      // Ignore
    }
  }, [ensureContext]);

  const playSoftChime = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.16);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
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
    playPageTurn,
    playSoftChime,
  };
}
