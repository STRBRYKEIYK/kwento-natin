import { useCallback, useEffect, useRef, useState } from 'react';

const TARGET_GAIN = 0.22;

/**
 * Original, opt-in evening home ambience synthesized with Web Audio API
 * (soft filtered pink-noise rain/breeze and quiet room hush). No external music,
 * no autoplay, and graceful fallback when audio is unavailable.
 */
export function useHomeAmbience() {
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'unavailable'
  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const sourceRef = useRef(null);

  const stopNodes = useCallback(() => {
    const ctx = ctxRef.current;
    const gain = gainRef.current;
    if (ctx && gain) {
      try {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.18);
      } catch {
        // Ignore teardown ramp errors in restricted environments.
      }
    }
    if (ctx && typeof ctx.suspend === 'function' && ctx.state === 'running') {
      ctx.suspend().catch(() => {});
    }
    setPlaying(false);
    setStatus(prev => (prev === 'unavailable' ? prev : 'idle'));
  }, []);

  const ensureGraph = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Paul Kellet pink-noise approximation for a gentle rain / evening hush.
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 620;
    lowpass.Q.value = 0.6;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 110;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    source.connect(lowpass);
    lowpass.connect(highpass);
    highpass.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);

    ctxRef.current = ctx;
    gainRef.current = gain;
    sourceRef.current = source;
    return ctx;
  }, []);

  const toggle = useCallback(async () => {
    if (playing) {
      stopNodes();
      return;
    }
    try {
      const ctx = ensureGraph();
      if (!ctx) {
        setStatus('unavailable');
        setPlaying(false);
        return;
      }
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const gain = gainRef.current;
      if (gain) {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(TARGET_GAIN, now + 0.55);
      }
      setPlaying(true);
      setStatus('playing');
    } catch {
      setPlaying(false);
      setStatus('unavailable');
    }
  }, [ensureGraph, playing, stopNodes]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden && playing) {
        stopNodes();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [playing, stopNodes]);

  useEffect(() => {
    return () => {
      try {
        sourceRef.current?.stop();
      } catch {
        // Already stopped.
      }
      const ctx = ctxRef.current;
      if (ctx && typeof ctx.close === 'function') {
        ctx.close().catch(() => {});
      }
      sourceRef.current = null;
      gainRef.current = null;
      ctxRef.current = null;
    };
  }, []);

  return {
    playing,
    status,
    unavailable: status === 'unavailable',
    toggle,
  };
}
