import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Optional gentle WebAudio night-rain ambience.
 * Starts strictly OFF and only plays on deliberate user toggle.
 */
export function usePahingaAudio() {
  const [enabled, setEnabled] = useState(false);

  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const sourceRef = useRef(null);
  const enabledRef = useRef(false);

  const applyGain = useCallback((isOn) => {
    const ctx = ctxRef.current;
    const gainNode = gainRef.current;
    if (!ctx || !gainNode) return;
    const target = isOn ? 0.042 : 0.0001;
    try {
      gainNode.gain.setTargetAtTime(target, ctx.currentTime, 0.24);
    } catch {
      gainNode.gain.value = target;
    }
  }, []);

  const ensureGraph = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const length = Math.floor(ctx.sampleRate * 2.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Warm pink-filtered rain texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.055;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    ctxRef.current = ctx;
    gainRef.current = gain;
    sourceRef.current = source;
    return ctx;
  }, []);

  const start = useCallback(async () => {
    try {
      const ctx = ensureGraph();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      enabledRef.current = true;
      setEnabled(true);
      applyGain(true);
      return true;
    } catch {
      enabledRef.current = false;
      setEnabled(false);
      return false;
    }
  }, [applyGain, ensureGraph]);

  const stop = useCallback(() => {
    enabledRef.current = false;
    setEnabled(false);
    applyGain(false);
    if (ctxRef.current && ctxRef.current.state === 'running') {
      void ctxRef.current.suspend().catch(() => {});
    }
  }, [applyGain]);

  const toggle = useCallback(async () => {
    if (enabledRef.current) {
      stop();
      return false;
    }
    return start();
  }, [start, stop]);

  const handleVisibilityPause = useCallback((hidden) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (hidden) {
      if (ctx.state === 'running') {
        void ctx.suspend().catch(() => {});
      }
    } else if (enabledRef.current && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }, []);

  useEffect(() => {
    return () => {
      enabledRef.current = false;
      if (sourceRef.current) {
        try {
          sourceRef.current.stop();
        } catch {
          // Ignore already stopped buffer source
        }
        sourceRef.current = null;
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  return {
    enabled,
    toggle,
    handleVisibilityPause,
  };
}
