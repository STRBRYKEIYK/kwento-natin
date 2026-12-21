import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Generates an original darkened cathedral/steel-chamber stereo impulse response
 * so every mechanical clock tick echoes naturally inside a vast empty hall.
 */
function createChamberImpulse(ctx, seconds = 2.4, decay = 2.6) {
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let smooth = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      const env = Math.min(1, i / (sampleRate * 0.012)) * Math.pow(1 - t, decay);
      const white = Math.random() * 2 - 1;
      const damp = 0.08 + (1 - t) * 0.34;
      smooth = smooth + damp * (white - smooth);
      const early = i === Math.floor(sampleRate * (0.042 + ch * 0.008)) ? 0.45 : 0;
      data[i] = (smooth * 0.85 + early) * env;
    }
  }
  return buffer;
}

/**
 * Zero-dependency audio engine for The Doomsday Clock.
 * - ON by default when Web Audio (or supplied MP3 tracks) is supported.
 * - Handles browser autoplay restrictions smoothly by unlocking on the first
 *   pointerdown/keydown gesture outside the Sound toggle button.
 * - Supports optional Firebase Storage MP3 URLs (`clockLoopUrl`, `transitionSfxUrl`);
 *   when absent or unavailable, falls back seamlessly to the synthesized Doomsday
 *   livestream echoing mechanical TICK/TOCK and chamber pulse.
 */
export function useDoomsdayAudio(
  activeRealm = 'classic',
  { isClockScene = false, clockLoopUrl = null, transitionSfxUrl = null } = {},
) {
  const [supported] = useState(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(
      window.AudioContext || window.webkitAudioContext || clockLoopUrl || transitionSfxUrl,
    );
  });
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(
      window.AudioContext || window.webkitAudioContext || clockLoopUrl || transitionSfxUrl,
    );
  });

  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const dryBusRef = useRef(null);
  const reverbBusRef = useRef(null);
  const classicGainRef = useRef(null);
  const imperialGainRef = useRef(null);
  const windGainRef = useRef(null);
  const noiseBufferRef = useRef(null);
  const nodesRef = useRef([]);
  const glitchTimerRef = useRef(null);
  const suspendTimerRef = useRef(null);
  const unlockCleanupRef = useRef(null);
  const clockLoopAudioRef = useRef(null);
  const clockLoopFailedRef = useRef(false);
  const transitionAudioRef = useRef(null);
  const enabledRef = useRef(enabled);
  const realmRef = useRef(activeRealm);
  const clockSceneRef = useRef(isClockScene);
  const lastTickIndexRef = useRef(0);

  enabledRef.current = enabled;
  realmRef.current = activeRealm;
  clockSceneRef.current = isClockScene;

  const isImperialRealm = realm => realm === 'imperial';

  const clearUnlockListeners = useCallback(() => {
    if (unlockCleanupRef.current) {
      unlockCleanupRef.current();
      unlockCleanupRef.current = null;
    }
  }, []);

  const syncClockLoop = useCallback(() => {
    const audioEl = clockLoopAudioRef.current;
    if (!audioEl || !clockLoopUrl || clockLoopFailedRef.current) return;
    const shouldPlay =
      enabledRef.current &&
      clockSceneRef.current &&
      (typeof document === 'undefined' || !document.hidden);
    if (shouldPlay) {
      const p = audioEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Autoplay gate may block until next user gesture; listeners handle unlock.
        });
      }
    } else if (typeof audioEl.pause === 'function') {
      audioEl.pause();
    }
  }, [clockLoopUrl]);

  useEffect(() => {
    if (!clockLoopUrl || typeof window === 'undefined' || typeof Audio === 'undefined') {
      clockLoopAudioRef.current = null;
      return undefined;
    }
    clockLoopFailedRef.current = false;
    const el = new Audio(clockLoopUrl);
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0.72;
    const onError = () => {
      clockLoopFailedRef.current = true;
    };
    el.addEventListener?.('error', onError);
    clockLoopAudioRef.current = el;
    syncClockLoop();
    return () => {
      el.removeEventListener?.('error', onError);
      el.pause?.();
      if (clockLoopAudioRef.current === el) clockLoopAudioRef.current = null;
    };
  }, [clockLoopUrl, syncClockLoop]);

  useEffect(() => {
    if (!transitionSfxUrl || typeof window === 'undefined' || typeof Audio === 'undefined') {
      transitionAudioRef.current = null;
      return undefined;
    }
    const el = new Audio(transitionSfxUrl);
    el.preload = 'auto';
    el.volume = 0.78;
    transitionAudioRef.current = el;
    return () => {
      el.pause?.();
      if (transitionAudioRef.current === el) transitionAudioRef.current = null;
    };
  }, [transitionSfxUrl]);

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
        classicGain.gain.linearRampToValueAtTime(0.036, now + fadeSec);
        imperialGain.gain.linearRampToValueAtTime(0.034, now + fadeSec);
      } else if (imperial) {
        classicGain.gain.linearRampToValueAtTime(0.005, now + fadeSec);
        imperialGain.gain.linearRampToValueAtTime(0.052, now + fadeSec);
      } else {
        classicGain.gain.linearRampToValueAtTime(0.036, now + fadeSec);
        imperialGain.gain.linearRampToValueAtTime(0.003, now + fadeSec);
      }

      if (windGain) {
        windGain.gain.cancelScheduledValues(now);
        windGain.gain.setValueAtTime(windGain.gain.value, now);
        windGain.gain.linearRampToValueAtTime(imperial ? 0.007 : 0.015, now + fadeSec);
      }
    } catch {
      // Ignore scheduling errors in restricted contexts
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

      let outputNode = ctx.destination;
      if (typeof ctx.createDynamicsCompressor === 'function') {
        const comp = ctx.createDynamicsCompressor();
        if (comp.threshold?.setValueAtTime) comp.threshold.setValueAtTime(-12, now);
        if (comp.knee?.setValueAtTime) comp.knee.setValueAtTime(14, now);
        if (comp.ratio?.setValueAtTime) comp.ratio.setValueAtTime(4, now);
        if (comp.attack?.setValueAtTime) comp.attack.setValueAtTime(0.004, now);
        if (comp.release?.setValueAtTime) comp.release.setValueAtTime(0.18, now);
        comp.connect(ctx.destination);
        outputNode = comp;
      }

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.connect(outputNode);

      const dryBus = ctx.createGain();
      dryBus.gain.setValueAtTime(1, now);
      dryBus.connect(master);

      let reverbBus = dryBus;
      if (typeof ctx.createConvolver === 'function') {
        try {
          const convolver = ctx.createConvolver();
          convolver.buffer = createChamberImpulse(ctx, 2.4, 2.55);
          const wetGain = ctx.createGain();
          wetGain.gain.setValueAtTime(0.54, now);
          convolver.connect(wetGain);
          wetGain.connect(master);
          reverbBus = convolver;
        } catch {
          reverbBus = dryBus;
        }
      }

      const sampleRate = ctx.sampleRate || 44100;
      const noiseBuf = ctx.createBuffer(1, sampleRate * 2, sampleRate);
      const noiseData = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseData.length; i += 1) {
        noiseData[i] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = noiseBuf;

      // Restrained dark D-minor / uncanny tension pad
      const classicFilter = ctx.createBiquadFilter();
      classicFilter.type = 'lowpass';
      classicFilter.frequency.setValueAtTime(215, now);
      classicFilter.Q.setValueAtTime(1.2, now);
      classicFilter.connect(dryBus);
      if (reverbBus !== dryBus) {
        const send = ctx.createGain();
        send.gain.setValueAtTime(0.38, now);
        classicFilter.connect(send);
        send.connect(reverbBus);
      }

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.075, now);
      lfoGain.gain.setValueAtTime(75, now);
      lfo.connect(lfoGain);
      lfoGain.connect(classicFilter.frequency);
      lfo.start(now);

      const classicGain = ctx.createGain();
      classicGain.gain.setValueAtTime(0.036, now);
      classicGain.connect(classicFilter);

      const classicSpecs = [
        { freq: 36.71, type: 'sine', detune: 0, amp: 0.44 },
        { freq: 73.42, type: 'sawtooth', detune: -7, amp: 0.2 },
        { freq: 73.42, type: 'triangle', detune: 6, amp: 0.18 },
        { freq: 110.0, type: 'sawtooth', detune: -4, amp: 0.13 },
        { freq: 155.56, type: 'sine', detune: 3, amp: 0.055 },
        { freq: 207.65, type: 'sine', detune: -3, amp: 0.035 },
      ];

      // Calm radiant golden sanctuary pad
      const imperialGain = ctx.createGain();
      imperialGain.gain.setValueAtTime(0.003, now);
      const imperialFilter = ctx.createBiquadFilter();
      imperialFilter.type = 'lowpass';
      imperialFilter.frequency.setValueAtTime(640, now);
      imperialFilter.Q.setValueAtTime(0.65, now);
      imperialGain.connect(imperialFilter);
      imperialFilter.connect(dryBus);
      if (reverbBus !== dryBus) {
        const send = ctx.createGain();
        send.gain.setValueAtTime(0.42, now);
        imperialFilter.connect(send);
        send.connect(reverbBus);
      }

      const imperialSpecs = [
        { freq: 73.42, type: 'sine', detune: 0, amp: 0.28 },
        { freq: 146.83, type: 'triangle', detune: -4, amp: 0.22 },
        { freq: 220.0, type: 'sine', detune: 3, amp: 0.18 },
        { freq: 293.66, type: 'triangle', detune: -3, amp: 0.13 },
        { freq: 369.99, type: 'sine', detune: 2, amp: 0.11 },
        { freq: 440.0, type: 'sine', detune: -1, amp: 0.055 },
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

      const wind = ctx.createBufferSource();
      wind.buffer = noiseBuf;
      wind.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(340, now);
      windFilter.Q.setValueAtTime(0.9, now);
      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.015, now);
      wind.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(dryBus);
      wind.start(now);
      created.push(wind);

      ctxRef.current = ctx;
      masterGainRef.current = master;
      dryBusRef.current = dryBus;
      reverbBusRef.current = reverbBus;
      classicGainRef.current = classicGain;
      imperialGainRef.current = imperialGain;
      windGainRef.current = windGain;
      nodesRef.current = created;

      applyRealmMix(realmRef.current, 0.05);
      return ctx;
    } catch {
      return null;
    }
  }, [applyRealmMix]);

  const setMasterTarget = useCallback((value, rampSec = 0.35) => {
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

  const playTick = useCallback(
    (realm = realmRef.current, tickIndex = 0) => {
      lastTickIndexRef.current = tickIndex;
      if (!enabledRef.current || (typeof document !== 'undefined' && document.hidden)) return;
      // When a custom looping MP3 clock track is active, let it supply the ticking.
      if (clockLoopUrl && !clockLoopFailedRef.current && clockLoopAudioRef.current) {
        if (clockLoopAudioRef.current.paused) syncClockLoop();
        return;
      }

      const ctx = ctxRef.current;
      const dryBus = dryBusRef.current;
      const reverbBus = reverbBusRef.current;
      const noiseBuf = noiseBufferRef.current;
      if (!ctx || !dryBus || !reverbBus) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      try {
        const now = ctx.currentTime;
        const imperial = isImperialRealm(realm);
        const isTick = Math.abs(Math.floor(tickIndex)) % 2 === 0;
        const isDownbeat = Math.abs(Math.floor(tickIndex)) % 4 === 0;

        if (noiseBuf) {
          const snap = ctx.createBufferSource();
          snap.buffer = noiseBuf;
          const bpHigh = ctx.createBiquadFilter();
          bpHigh.type = 'bandpass';
          bpHigh.frequency.setValueAtTime(isTick ? 2950 : 2320, now);
          bpHigh.Q.setValueAtTime(3.2, now);

          const bpBody = ctx.createBiquadFilter();
          bpBody.type = 'bandpass';
          bpBody.frequency.setValueAtTime(isTick ? 1320 : 980, now);
          bpBody.Q.setValueAtTime(2.4, now);

          const snapGain = ctx.createGain();
          snapGain.gain.setValueAtTime(0.0001, now);
          snapGain.gain.linearRampToValueAtTime(isTick ? 0.34 : 0.28, now + 0.002);
          snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

          const revSend = ctx.createGain();
          revSend.gain.setValueAtTime(0.68, now);

          snap.connect(bpHigh);
          snap.connect(bpBody);
          bpHigh.connect(snapGain);
          bpBody.connect(snapGain);
          snapGain.connect(dryBus);
          snapGain.connect(revSend);
          revSend.connect(reverbBus);

          snap.start(now, Math.random() * 1.4, 0.04);
        }

        const ping = ctx.createOscillator();
        const pingGain = ctx.createGain();
        const pingRev = ctx.createGain();
        ping.type = 'triangle';
        ping.frequency.setValueAtTime(
          imperial ? (isTick ? 960 : 790) : isTick ? 820 : 655,
          now,
        );
        ping.frequency.exponentialRampToValueAtTime(
          imperial ? (isTick ? 620 : 510) : isTick ? 520 : 420,
          now + 0.048,
        );
        pingGain.gain.setValueAtTime(0.0001, now);
        pingGain.gain.linearRampToValueAtTime(isTick ? 0.14 : 0.115, now + 0.0025);
        pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
        pingRev.gain.setValueAtTime(0.62, now);
        ping.connect(pingGain);
        pingGain.connect(dryBus);
        pingGain.connect(pingRev);
        pingRev.connect(reverbBus);
        ping.start(now);
        ping.stop(now + 0.075);

        const sub = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(isDownbeat ? 62 : isTick ? 58 : 53, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + 0.42);
        subGain.gain.setValueAtTime(0.0001, now);
        subGain.gain.linearRampToValueAtTime(isDownbeat ? 0.4 : isTick ? 0.31 : 0.25, now + 0.014);
        subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
        sub.connect(subGain);
        subGain.connect(dryBus);
        sub.start(now);
        sub.stop(now + 0.5);

        const punch = ctx.createOscillator();
        const punchGain = ctx.createGain();
        punch.type = 'triangle';
        punch.frequency.setValueAtTime(isTick ? 118 : 104, now);
        punch.frequency.exponentialRampToValueAtTime(58, now + 0.14);
        punchGain.gain.setValueAtTime(0.0001, now);
        punchGain.gain.linearRampToValueAtTime(isDownbeat ? 0.11 : 0.08, now + 0.008);
        punchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        punch.connect(punchGain);
        punchGain.connect(dryBus);
        punch.start(now);
        punch.stop(now + 0.2);

        if (imperial && isTick) {
          const bell = ctx.createOscillator();
          const bellGain = ctx.createGain();
          bell.type = 'sine';
          bell.frequency.setValueAtTime(isDownbeat ? 1174.66 : 880, now);
          bellGain.gain.setValueAtTime(0.0001, now);
          bellGain.gain.linearRampToValueAtTime(0.022, now + 0.006);
          bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
          bell.connect(bellGain);
          bellGain.connect(reverbBus);
          bell.start(now);
          bell.stop(now + 0.45);
        }
      } catch {
        // Ignore Web Audio errors in restricted contexts
      }
    },
    [clockLoopUrl, syncClockLoop],
  );

  const playTransitionClip = useCallback(() => {
    const el = transitionAudioRef.current;
    if (!el || !transitionSfxUrl) return false;
    try {
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return true;
    } catch {
      return false;
    }
  }, [transitionSfxUrl]);

  const triggerTemporalTexture = useCallback(() => {
    if (
      !enabledRef.current ||
      !clockSceneRef.current ||
      (typeof document !== 'undefined' && document.hidden)
    ) {
      return;
    }
    if (clockLoopUrl && !clockLoopFailedRef.current) return;
    const ctx = ctxRef.current;
    const reverbBus = reverbBusRef.current;
    const noiseBuf = noiseBufferRef.current;
    if (!ctx || !reverbBus || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      if (Math.random() < 0.55 && noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1700 + Math.random() * 1700, now);
        bp.Q.setValueAtTime(2.6, now);
        const dur = 0.07 + Math.random() * 0.1;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.022, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(bp);
        bp.connect(g);
        g.connect(reverbBus);
        src.start(now, Math.random() * 1.2, dur + 0.03);
      } else {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        const base = isImperialRealm(realmRef.current) ? 293.66 : 146.83;
        osc.frequency.setValueAtTime(base * 0.96, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.07, now + 1.1);
        const lp = ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(520, now);
        lp.Q.setValueAtTime(4.2, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.028, now + 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
        osc.connect(lp);
        lp.connect(g);
        g.connect(reverbBus);
        osc.start(now);
        osc.stop(now + 2.0);
      }
    } catch {
      // Ignore
    }
  }, [clockLoopUrl]);

  const clearGlitchTimer = useCallback(() => {
    if (glitchTimerRef.current) {
      window.clearTimeout(glitchTimerRef.current);
      glitchTimerRef.current = null;
    }
  }, []);

  // Auto-start soundscape on mount when enabled by default, with clean first-gesture unlock.
  useEffect(() => {
    if (!supported || !enabled) return undefined;
    const ctx = ensureGraph();
    if (ctx) {
      applyRealmMix(realmRef.current, 0.12);
      setMasterTarget(0.88, 0.35);
      if (ctx.state === 'suspended') {
        const res = ctx.resume();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    }
    syncClockLoop();

    if (ctx && ctx.state === 'suspended') {
      const unlock = e => {
        if (!enabledRef.current) {
          clearUnlockListeners();
          return;
        }
        // Let clicks directly on the Sound toggle button mute cleanly without re-enabling.
        if (e?.target?.closest?.('.dc-sound-btn')) {
          clearUnlockListeners();
          return;
        }
        clearUnlockListeners();
        const activeCtx = ensureGraph();
        if (activeCtx) {
          if (activeCtx.state === 'suspended') {
            activeCtx.resume().catch(() => {});
          }
          applyRealmMix(realmRef.current, 0.12);
          setMasterTarget(0.88, 0.28);
          if (clockSceneRef.current) {
            playTick(realmRef.current, lastTickIndexRef.current);
          }
        }
        syncClockLoop();
      };
      window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
      window.addEventListener('keydown', unlock, { passive: true, capture: true });
      unlockCleanupRef.current = () => {
        window.removeEventListener('pointerdown', unlock, { capture: true });
        window.removeEventListener('keydown', unlock, { capture: true });
      };
    }

    return clearUnlockListeners;
    // Run once on initial mount for default-on autoplay behavior.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep looping MP3 clock track synced with scene/enabled state.
  useEffect(() => {
    syncClockLoop();
  }, [enabled, isClockScene, syncClockLoop]);

  // Schedule faint intermittent temporal static/warped textures ONLY on Scene 1 while sound is enabled.
  useEffect(() => {
    clearGlitchTimer();
    if (!enabled || !isClockScene) return undefined;

    const scheduleNext = () => {
      const waitMs = 6000 + Math.floor(Math.random() * 7000);
      glitchTimerRef.current = window.setTimeout(() => {
        triggerTemporalTexture();
        if (enabledRef.current && clockSceneRef.current) {
          scheduleNext();
        }
      }, waitMs);
    };
    scheduleNext();
    return clearGlitchTimer;
  }, [enabled, isClockScene, clearGlitchTimer, triggerTemporalTexture]);

  const toggle = useCallback(
    (initialTickIndex = 0) => {
      if (suspendTimerRef.current) {
        window.clearTimeout(suspendTimerRef.current);
        suspendTimerRef.current = null;
      }
      setEnabled(prev => {
        const next = !prev;
        enabledRef.current = next;
        if (next) {
          const ctx = ensureGraph();
          if (ctx) {
            if (ctx.state === 'suspended') {
              ctx.resume().catch(() => {});
            }
            applyRealmMix(realmRef.current, 0.12);
            setMasterTarget(0.88, 0.28);
            if (clockSceneRef.current) {
              playTick(realmRef.current, initialTickIndex);
            }
          }
          syncClockLoop();
        } else {
          clearUnlockListeners();
          clearGlitchTimer();
          clockLoopAudioRef.current?.pause?.();
          transitionAudioRef.current?.pause?.();
          setMasterTarget(0.0001, 0.24);
          const ctx = ctxRef.current;
          if (ctx && ctx.state === 'running') {
            suspendTimerRef.current = window.setTimeout(() => {
              if (!enabledRef.current && ctxRef.current?.state === 'running') {
                ctxRef.current.suspend().catch(() => {});
              }
            }, 300);
          }
        }
        return next;
      });
    },
    [
      applyRealmMix,
      clearGlitchTimer,
      clearUnlockListeners,
      ensureGraph,
      playTick,
      setMasterTarget,
      syncClockLoop,
    ],
  );

  useEffect(() => {
    if (!enabled) return;
    applyRealmMix(activeRealm, 0.9);
  }, [activeRealm, applyRealmMix, enabled]);

  useEffect(() => {
    const onVisibility = () => {
      const ctx = ctxRef.current;
      if (!enabledRef.current) return;
      if (document.hidden) {
        clearGlitchTimer();
        clockLoopAudioRef.current?.pause?.();
        ctx?.suspend?.().catch(() => {});
      } else {
        ctx?.resume?.().catch(() => {});
        applyRealmMix(realmRef.current, 0.35);
        syncClockLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [applyRealmMix, clearGlitchTimer, syncClockLoop]);

  useEffect(() => {
    return () => {
      clearUnlockListeners();
      clearGlitchTimer();
      if (suspendTimerRef.current) window.clearTimeout(suspendTimerRef.current);
      clockLoopAudioRef.current?.pause?.();
      transitionAudioRef.current?.pause?.();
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
  }, [clearGlitchTimer, clearUnlockListeners]);

  const playRealmShift = useCallback(
    nextRealm => {
      if (!enabledRef.current || (typeof document !== 'undefined' && document.hidden)) return;
      if (playTransitionClip()) return;
      const ctx = ctxRef.current;
      const dryBus = dryBusRef.current;
      const reverbBus = reverbBusRef.current;
      if (!ctx || !dryBus || !reverbBus || ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        const imperial = isImperialRealm(nextRealm);

        const boom = ctx.createOscillator();
        const boomGain = ctx.createGain();
        boom.type = 'sine';
        boom.frequency.setValueAtTime(98, now);
        boom.frequency.exponentialRampToValueAtTime(34, now + 0.7);
        boomGain.gain.setValueAtTime(0.001, now);
        boomGain.gain.linearRampToValueAtTime(0.32, now + 0.03);
        boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);
        boom.connect(boomGain);
        boomGain.connect(dryBus);
        boom.start(now);
        boom.stop(now + 0.96);

        const freqs = imperial ? [293.66, 369.99, 587.33] : [146.83, 220, 293.66];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = imperial ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.04);
          g.gain.setValueAtTime(0.0001, now + idx * 0.04);
          g.gain.linearRampToValueAtTime(0.048, now + idx * 0.04 + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.95);
          osc.connect(g);
          g.connect(reverbBus);
          osc.start(now + idx * 0.04);
          osc.stop(now + idx * 0.04 + 1.0);
        });
      } catch {
        // Ignore
      }
    },
    [playTransitionClip],
  );

  const playSceneStep = useCallback(() => {
    if (!enabledRef.current || (typeof document !== 'undefined' && document.hidden)) return;
    const ctx = ctxRef.current;
    const reverbBus = reverbBusRef.current;
    if (!ctx || !reverbBus || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const imperial = isImperialRealm(realmRef.current);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(imperial ? 587.33 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(imperial ? 880 : 659.25, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.036, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(reverbBus);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // Ignore
    }
  }, []);

  const playArrivalChord = useCallback(() => {
    if (!enabledRef.current || (typeof document !== 'undefined' && document.hidden)) return;
    const ctx = ctxRef.current;
    const reverbBus = reverbBusRef.current;
    const dryBus = dryBusRef.current;
    if (!ctx || !reverbBus || !dryBus || ctx.state !== 'running') return;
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
        g.gain.linearRampToValueAtTime(0.052, now + 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
        osc.connect(filter);
        filter.connect(g);
        g.connect(reverbBus);
        g.connect(dryBus);
        osc.start(now);
        osc.stop(now + 2.9);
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
