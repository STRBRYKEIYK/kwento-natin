import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Opt-in, zero-dependency Web Audio API theatrical soundscape for The Doomsday Clock.
 * Muted by default until the user explicitly activates Sound, respects tab visibility,
 * and degrades silently in restricted environments or jsdom.
 */
export function useDoomsdayAudio(activeRealm = 'classic') {
  const [supported] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.AudioContext || window.webkitAudioContext),
  );
  const [enabled, setEnabled] = useState(false);

  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const classicGainRef = useRef(null);
  const imperialGainRef = useRef(null);
  const windGainRef = useRef(null);
  const filterRef = useRef(null);
  const lfoRef = useRef(null);
  const nodesRef = useRef([]);
  const enabledRef = useRef(false);
  const realmRef = useRef(activeRealm);

  enabledRef.current = enabled;
  realmRef.current = activeRealm;

  const isImperialRealm = realm => realm === 'imperial';

  const applyRealmMix = useCallback((realm, fadeSec = 0.85) => {
    const ctx = ctxRef.current;
    const classicGain = classicGainRef.current;
    const imperialGain = imperialGainRef.current;
    const windGain = windGainRef.current;
    if (!ctx || !classicGain || !imperialGain) return;

    const now = ctx.currentTime;
    const imperial = isImperialRealm(realm);
    try {
      classicGain.gain.cancelScheduledValues(now);
      imperialGain.gain.cancelScheduledValues(now);
      classicGain.gain.setValueAtTime(classicGain.gain.value, now);
      imperialGain.gain.setValueAtTime(imperialGain.gain.value, now);

      if (realm === 'convergence') {
        classicGain.gain.linearRampToValueAtTime(0.055, now + fadeSec);
        imperialGain.gain.linearRampToValueAtTime(0.05, now + fadeSec);
      } else if (imperial) {
        classicGain.gain.linearRampToValueAtTime(0.008, now + fadeSec);
        imperialGain.gain.linearRampToValueAtTime(0.068, now + fadeSec);
      } else {
        classicGain.gain.linearRampToValueAtTime(0.072, now + fadeSec);
        imperialGain.gain.linearRampToValueAtTime(0.004, now + fadeSec);
      }

      if (windGain) {
        windGain.gain.cancelScheduledValues(now);
        windGain.gain.setValueAtTime(windGain.gain.value, now);
        windGain.gain.linearRampToValueAtTime(imperial ? 0.01 : 0.022, now + fadeSec);
      }
    } catch {
      // Ignore Web Audio scheduling errors in restricted contexts
    }
  }, []);

  const ensureGraph = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (ctxRef.current) return ctxRef.current;

    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240, now);
      filter.Q.setValueAtTime(1.1, now);
      filter.connect(master);

      // Slow breathing filter sweep (Latverian brass/organ atmosphere)
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.09, now);
      lfoGain.gain.setValueAtTime(95, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(now);

      // Classic Doom dark D-minor sub-bass & brass/organ pad
      const classicGain = ctx.createGain();
      classicGain.gain.setValueAtTime(0.072, now);
      classicGain.connect(filter);

      const classicSpecs = [
        { freq: 36.71, type: 'sine', detune: 0, amp: 0.42 }, // D1 sub
        { freq: 73.42, type: 'sawtooth', detune: -6, amp: 0.24 }, // D2
        { freq: 73.42, type: 'triangle', detune: 5, amp: 0.22 }, // D2 chorus
        { freq: 110.0, type: 'sawtooth', detune: -3, amp: 0.16 }, // A2
        { freq: 146.83, type: 'triangle', detune: 4, amp: 0.14 }, // D3
        { freq: 174.61, type: 'sine', detune: -2, amp: 0.08 }, // F3 subtle minor tension
      ];

      // God Emperor radiant D-major / Lydian golden choir pad
      const imperialGain = ctx.createGain();
      imperialGain.gain.setValueAtTime(0.004, now);
      imperialGain.connect(master);

      const imperialFilter = ctx.createBiquadFilter();
      imperialFilter.type = 'lowpass';
      imperialFilter.frequency.setValueAtTime(680, now);
      imperialFilter.Q.setValueAtTime(0.7, now);
      imperialGain.disconnect();
      imperialGain.connect(imperialFilter);
      imperialFilter.connect(master);

      const imperialSpecs = [
        { freq: 73.42, type: 'sine', detune: 0, amp: 0.3 }, // D2 foundation
        { freq: 146.83, type: 'triangle', detune: -4, amp: 0.24 }, // D3
        { freq: 220.0, type: 'sine', detune: 3, amp: 0.2 }, // A3
        { freq: 293.66, type: 'triangle', detune: -3, amp: 0.14 }, // D4
        { freq: 369.99, type: 'sine', detune: 2, amp: 0.12 }, // F#4 radiant major third
        { freq: 440.0, type: 'sine', detune: -1, amp: 0.06 }, // A4 golden shimmer
      ];

      const created = [lfo];
      const spawnPad = (specs, target) => {
        for (const s of specs) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = s.type;
          osc.frequency.setValueAtTime(s.freq, now);
          osc.detune.setValueAtTime(s.detune, now);
          gain.gain.setValueAtTime(s.amp, now);
          osc.connect(gain);
          gain.connect(target);
          osc.start(now);
          created.push(osc);
        }
      };

      spawnPad(classicSpecs, classicGain);
      spawnPad(imperialSpecs, imperialGain);

      // Subtle atmospheric wind bed (2-second seamless noise buffer)
      const sampleRate = ctx.sampleRate || 44100;
      const noiseBuf = ctx.createBuffer(1, sampleRate * 2, sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      noise.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(420, now);
      windFilter.Q.setValueAtTime(0.85, now);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.02, now);

      noise.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      noise.start(now);
      created.push(noise);

      ctxRef.current = ctx;
      masterGainRef.current = master;
      classicGainRef.current = classicGain;
      imperialGainRef.current = imperialGain;
      windGainRef.current = windGain;
      filterRef.current = filter;
      lfoRef.current = lfo;
      nodesRef.current = created;

      applyRealmMix(realmRef.current, 0.05);
      return ctx;
    } catch {
      return null;
    }
  }, [applyRealmMix]);

  const setMasterTarget = useCallback((value, rampSec = 0.45) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    try {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(Math.max(0.0001, value), now + rampSec);
    } catch {
      // Ignore
    }
  }, []);

  const toggle = useCallback(() => {
    setEnabled(prev => {
      const next = !prev;
      enabledRef.current = next;
      if (next) {
        const ctx = ensureGraph();
        if (ctx) {
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
          applyRealmMix(realmRef.current, 0.15);
          setMasterTarget(0.82, 0.55);
        }
      } else {
        setMasterTarget(0.0001, 0.3);
        const ctx = ctxRef.current;
        if (ctx && ctx.state === 'running') {
          window.setTimeout(() => {
            if (!enabledRef.current && ctxRef.current?.state === 'running') {
              ctxRef.current.suspend().catch(() => {});
            }
          }, 340);
        }
      }
      return next;
    });
  }, [applyRealmMix, ensureGraph, setMasterTarget]);

  // Crossfade ambient score smoothly when scene realm changes.
  useEffect(() => {
    if (!enabled) return;
    applyRealmMix(activeRealm, 0.9);
  }, [activeRealm, applyRealmMix, enabled]);

  // Automatically pause audio when the tab is hidden; resume cleanly when visible.
  useEffect(() => {
    const onVisibility = () => {
      const ctx = ctxRef.current;
      if (!ctx || !enabledRef.current) return;
      if (document.hidden) {
        ctx.suspend().catch(() => {});
      } else {
        ctx.resume().catch(() => {});
        applyRealmMix(realmRef.current, 0.4);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [applyRealmMix]);

  // Full cleanup on unmount.
  useEffect(() => {
    return () => {
      for (const node of nodesRef.current) {
        try {
          node.stop();
        } catch {
          // Ignore already stopped
        }
      }
      nodesRef.current = [];
      if (ctxRef.current && typeof ctxRef.current.close === 'function') {
        ctxRef.current.close().catch(() => {});
      }
      ctxRef.current = null;
    };
  }, []);

  const playTick = useCallback(realm => {
    if (!enabledRef.current || document.hidden) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const imperial = isImperialRealm(realm);

      // Watchmaker metallic escapement click
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(imperial ? 2680 : 2120, now);
      ping.frequency.exponentialRampToValueAtTime(imperial ? 1180 : 880, now + 0.032);
      pingGain.gain.setValueAtTime(0.0001, now);
      pingGain.gain.linearRampToValueAtTime(imperial ? 0.022 : 0.026, now + 0.003);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      ping.connect(pingGain);
      pingGain.connect(master);
      ping.start(now);
      ping.stop(now + 0.05);

      // Subtle low mechanical thud
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(imperial ? 132 : 98, now);
      thud.frequency.exponentialRampToValueAtTime(46, now + 0.055);
      thudGain.gain.setValueAtTime(0.036, now);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      thud.connect(thudGain);
      thudGain.connect(master);
      thud.start(now);
      thud.stop(now + 0.07);
    } catch {
      // Ignore
    }
  }, []);

  const playRealmShift = useCallback(nextRealm => {
    if (!enabledRef.current || document.hidden) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const imperial = isImperialRealm(nextRealm);

      // Deep theatrical sub-boom
      const boom = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(98, now);
      boom.frequency.exponentialRampToValueAtTime(38, now + 0.65);
      boomGain.gain.setValueAtTime(0.001, now);
      boomGain.gain.linearRampToValueAtTime(0.24, now + 0.035);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      boom.connect(boomGain);
      boomGain.connect(master);
      boom.start(now);
      boom.stop(now + 0.9);

      // Harmonic portal shimmer
      const freqs = imperial ? [293.66, 369.99, 587.33] : [146.83, 220, 293.66];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = imperial ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.04);
        g.gain.setValueAtTime(0.0001, now + idx * 0.04);
        g.gain.linearRampToValueAtTime(0.042, now + idx * 0.04 + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.9);
        osc.connect(g);
        g.connect(master);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.95);
      });
    } catch {
      // Ignore
    }
  }, []);

  const playSceneStep = useCallback(() => {
    if (!enabledRef.current || document.hidden) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const imperial = isImperialRealm(realmRef.current);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(imperial ? 587.33 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(imperial ? 880 : 659.25, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch {
      // Ignore
    }
  }, []);

  const playArrivalChord = useCallback(() => {
    if (!enabledRef.current || document.hidden) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const chord = [73.42, 146.83, 220, 293.66, 369.99, 440];
      chord.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx < 2 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.048, now + 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
        osc.connect(filter);
        filter.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 2.7);
      });
    } catch {
      // Ignore
    }
  }, []);

  return {
    enabled,
    supported,
    toggle,
    playTick,
    playRealmShift,
    playSceneStep,
    playArrivalChord,
  };
}
