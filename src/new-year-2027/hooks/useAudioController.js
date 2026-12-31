import { useCallback, useEffect, useRef, useState } from 'react';
import { EXPERIENCE_CONFIG } from '../config/experienceConfig.js';

// Gentle warm chord frequencies (Hz) tailored to each emotional scene.
const SCENE_CHORDS = {
  midnight: [196.0, 246.94, 293.66, 369.99],      // Gmaj7
  clock1111: [220.0, 261.63, 329.63, 392.0],      // Am7
  constellation: [174.61, 220.0, 261.63, 329.63], // Fmaj7
  letters: [164.81, 207.65, 246.94, 329.63],      // Warm E major pad
  countdown: [146.83, 220.0, 261.63, 329.63],     // Dm9 anticipation
  celebration: [261.63, 329.63, 392.0, 493.88],   // Cmaj7 luminous
  dawn: [293.66, 369.99, 440.0, 554.37],          // Dmaj7 sunrise
};

function readSavedAudioPref() {
  if (typeof window === 'undefined') return { volume: 0.36 };
  try {
    const raw = window.localStorage.getItem(EXPERIENCE_CONFIG.storageKeys.audio);
    if (!raw) return { volume: 0.36 };
    const parsed = JSON.parse(raw);
    const vol = Number(parsed?.volume);
    return { volume: Number.isFinite(vol) ? Math.min(1, Math.max(0, vol)) : 0.36 };
  } catch {
    return { volume: 0.36 };
  }
}

function saveAudioPref(pref) {
  try {
    window.localStorage.setItem(EXPERIENCE_CONFIG.storageKeys.audio, JSON.stringify(pref));
  } catch {
    // Ignore storage failures in private browsing.
  }
}

/**
 * Pure Web Audio ambient soundtrack & delicate UI foley.
 * - Strictly disabled by default; never autoplays before explicit user interaction.
 * - Soft warm piano-like pad crossfading across scenes, subtle clock tick,
 *   delicate paper rustle for envelopes/pages, and midnight chime harmonics.
 */
export function useAudioController(activeScene = 'midnight') {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolumeState] = useState(() => readSavedAudioPref().volume);

  const ctxRef = useRef(null);
  const masterRef = useRef(null);
  const padGainRef = useRef(null);
  const chordTimerRef = useRef(null);
  const enabledRef = useRef(false);
  const sceneRef = useRef(activeScene);
  sceneRef.current = activeScene;

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = Math.max(0.0001, volume * 0.42);
      const padGain = ctx.createGain();
      padGain.gain.value = 0.28;
      padGain.connect(master);
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterRef.current = master;
      padGainRef.current = padGain;
    }
    return ctxRef.current;
  }, [volume]);

  const playWarmChord = useCallback(sceneKey => {
    const ctx = ctxRef.current;
    const padGain = padGainRef.current;
    if (!ctx || !padGain || !enabledRef.current || ctx.state !== 'running') return;

    const notes = SCENE_CHORDS[sceneKey] || SCENE_CHORDS.midnight;
    const now = ctx.currentTime;
    const duration = 6.2;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055 / (idx * 0.28 + 1), now + 1.3 + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(padGain);

      osc.start(now + idx * 0.08);
      osc.stop(now + duration + 0.15);
    });
  }, []);

  const stopAmbientLoop = useCallback(() => {
    if (chordTimerRef.current) {
      window.clearInterval(chordTimerRef.current);
      chordTimerRef.current = null;
    }
  }, []);

  const startAmbientLoop = useCallback(() => {
    stopAmbientLoop();
    playWarmChord(sceneRef.current);
    chordTimerRef.current = window.setInterval(() => {
      playWarmChord(sceneRef.current);
    }, 5200);
  }, [playWarmChord, stopAmbientLoop]);

  const toggleAudio = useCallback(() => {
    if (enabledRef.current) {
      enabledRef.current = false;
      setEnabled(false);
      stopAmbientLoop();
      if (ctxRef.current && ctxRef.current.state === 'running') {
        void ctxRef.current.suspend().catch(() => {});
      }
      return;
    }

    const ctx = ensureContext();
    if (!ctx) return;
    enabledRef.current = true;
    setEnabled(true);
    const resumePromise = ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
    Promise.resolve(resumePromise)
      .then(() => {
        if (enabledRef.current) startAmbientLoop();
      })
      .catch(() => {
        enabledRef.current = false;
        setEnabled(false);
      });
  }, [ensureContext, startAmbientLoop, stopAmbientLoop]);

  const setVolume = useCallback(nextVol => {
    const clamped = Math.min(1, Math.max(0, Number(nextVol) || 0));
    setVolumeState(clamped);
    saveAudioPref({ volume: clamped });
    if (masterRef.current && ctxRef.current) {
      masterRef.current.gain.setTargetAtTime(Math.max(0.0001, clamped * 0.42), ctxRef.current.currentTime, 0.08);
    }
  }, []);

  const playPaperSound = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || !enabledRef.current || ctx.state !== 'running') return;
    const len = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.value = 0.065;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
  }, []);

  const playClockTick = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || !enabledRef.current || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.032);
    gain.gain.setValueAtTime(0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.05);
  }, []);

  const playChime = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || !enabledRef.current || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.0001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.09 / (i * 0.35 + 1), now + i * 0.12 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 2.8);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 2.9);
    });
  }, []);

  // Softly crossfade into the new scene chord when changing acts while audio is enabled.
  useEffect(() => {
    if (enabledRef.current) {
      playWarmChord(activeScene);
    }
  }, [activeScene, playWarmChord]);

  useEffect(() => {
    return () => {
      enabledRef.current = false;
      stopAmbientLoop();
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopAmbientLoop]);

  return {
    enabled,
    volume,
    toggleAudio,
    setVolume,
    playPaperSound,
    playClockTick,
    playChime,
  };
}
