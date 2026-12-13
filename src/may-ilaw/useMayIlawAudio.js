import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Pure Web Audio API nocturnal soundscape for May Ilaw.
 * - Zero external audio files, zero broken links.
 * - Strictly user-initiated (starts on first tap or audio toggle).
 * - Gently shifts harmonic warmth by scene mood and plays a soft wooden-chime note on transitions.
 */
export function useMayIlawAudio() {
  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const padGainRef = useRef(null);
  const filterRef = useRef(null);
  const oscsRef = useRef([]);
  const [enabled, setEnabled] = useState(false);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current) {
      try {
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        filter.Q.value = 0.7;

        const padGain = ctx.createGain();
        padGain.gain.value = 0.14;
        filter.connect(padGain);
        padGain.connect(master);

        // Warm Fmaj7 / Dmin9 nocturnal hum (F3, A3, C4, E4)
        const freqs = [174.61, 220.0, 261.63, 329.63];
        const oscs = freqs.map((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          osc.detune.value = (idx - 1.5) * 3.5;

          const voiceGain = ctx.createGain();
          voiceGain.gain.value = idx === 0 ? 0.34 : 0.16;
          osc.connect(voiceGain);
          voiceGain.connect(filter);
          osc.start();
          return osc;
        });

        ctxRef.current = ctx;
        masterGainRef.current = master;
        padGainRef.current = padGain;
        filterRef.current = filter;
        oscsRef.current = oscs;
      } catch {
        return null;
      }
    }

    return ctxRef.current;
  }, []);

  const playChime = useCallback((freq = 523.25) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.004, now + 1.1);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 1.4);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }, []);

  const setMood = useCallback((mood) => {
    const ctx = ctxRef.current;
    const filter = filterRef.current;
    if (!ctx || !filter || ctx.state !== 'running') return;

    const targetFreq =
      mood === 'night'
        ? 440
        : mood === 'embers'
          ? 640
          : mood === 'prayer'
            ? 380
            : mood === 'letter'
              ? 480
              : 540;

    try {
      filter.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.45);
    } catch {
      // Ignore
    }
  }, []);

  const start = useCallback(async () => {
    const ctx = ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const master = masterGainRef.current;
      if (master) {
        master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.45);
      }
      setEnabled(true);
      return true;
    } catch {
      return false;
    }
  }, [ensureContext]);

  const stop = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      try {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
      } catch {
        // Ignore
      }
    }
    setEnabled(false);
  }, []);

  const toggle = useCallback(async () => {
    if (enabled) {
      stop();
    } else {
      const ok = await start();
      if (ok) playChime(587.33);
    }
  }, [enabled, start, stop, playChime]);

  useEffect(() => {
    return () => {
      const ctx = ctxRef.current;
      if (ctx) {
        try {
          oscsRef.current.forEach((o) => {
            try {
              o.stop();
            } catch {
              // Ignore
            }
          });
          ctx.close();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  return { enabled, start, stop, toggle, playChime, setMood };
}
