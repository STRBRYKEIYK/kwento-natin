import { useCallback, useEffect, useRef, useState } from 'react';

function createNoiseBuffer(ctx, durationSec) {
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    // Gentle pink/brown shaping so it sounds like warm cotton rag paper, not harsh static
    last = (last + 0.14 * white) / 1.14;
    data[i] = last * 2.2;
  }
  return buffer;
}

export function useBibleSound() {
  const [muted, setMuted] = useState(false);
  const ctxRef = useRef(null);

  const ensureContext = useCallback(() => {
    if (muted || typeof window === 'undefined') return null;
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
  }, [muted]);

  useEffect(() => {
    return () => {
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
      source.buffer = createNoiseBuffer(ctx, 0.24);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.1);
      filter.frequency.exponentialRampToValueAtTime(680, now + 0.23);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.25);
    } catch {
      // Ignore audio failures gracefully
    }
  }, [ensureContext]);

  const playCoverOpen = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Warm low leather thud + gentle paper settle
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.28);

      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.0001, now);
      oscGain.gain.linearRampToValueAtTime(0.09, now + 0.035);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);

      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.34);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.32);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.07, now + 0.08);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.35);
    } catch {
      // Ignore audio failures gracefully
    }
  }, [ensureContext]);

  const playRibbonPull = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.16);

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(2800, now + 0.14);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.17);
    } catch {
      // Ignore audio failures gracefully
    }
  }, [ensureContext]);

  const playSealBreak = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Soft crisp wax snap + gentle chime harmonic
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, now);
      osc.frequency.exponentialRampToValueAtTime(396, now + 0.38);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.42);
    } catch {
      // Ignore audio failures gracefully
    }
  }, [ensureContext]);

  const playGoldChime = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25]; // C5 -> E5 warm ascending chime
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.055, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.45);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.48);
      });
    } catch {
      // Ignore audio failures gracefully
    }
  }, [ensureContext]);

  const playUnlockChord = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6 golden arpeggio
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
        gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.09 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.72);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.75);
      });
    } catch {
      // Ignore audio failures gracefully
    }
  }, [ensureContext]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  return {
    muted,
    toggleMute,
    playCoverOpen,
    playPageTurn,
    playRibbonPull,
    playSealBreak,
    playGoldChime,
    playUnlockChord,
  };
}
