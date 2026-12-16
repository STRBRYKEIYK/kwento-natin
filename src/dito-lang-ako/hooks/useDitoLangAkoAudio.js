import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Manages optional gentle WebAudio night ambience (default OFF, user-initiated)
 * and single-channel voice playback with progress tracking and ambient ducking.
 */
export function useDitoLangAkoAudio() {
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [volume, setVolumeState] = useState(0.35);
  const [activeVoiceId, setActiveVoiceId] = useState(null);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failedVoiceIds, setFailedVoiceIds] = useState(() => new Set());

  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const noiseSourceRef = useRef(null);
  const voiceAudioRef = useRef(null);
  const volumeRef = useRef(0.35);
  const ambientEnabledRef = useRef(false);
  const duckedRef = useRef(false);

  const applyGain = useCallback((nextVol, ducked) => {
    const ctx = ctxRef.current;
    const gainNode = masterGainRef.current;
    if (!ctx || !gainNode) return;
    const target = ambientEnabledRef.current
      ? Math.max(0.0001, nextVol * (ducked ? 0.22 : 1) * 0.14)
      : 0.0001;
    try {
      gainNode.gain.setTargetAtTime(target, ctx.currentTime, 0.18);
    } catch {
      gainNode.gain.value = target;
    }
  }, []);

  const ensureAmbientGraph = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const length = Math.floor(ctx.sampleRate * 2.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.06;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 680;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    ctxRef.current = ctx;
    masterGainRef.current = gain;
    noiseSourceRef.current = source;
    return ctx;
  }, []);

  const startAmbient = useCallback(async () => {
    try {
      const ctx = ensureAmbientGraph();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      ambientEnabledRef.current = true;
      setAmbientEnabled(true);
      applyGain(volumeRef.current, duckedRef.current);
      return true;
    } catch {
      ambientEnabledRef.current = false;
      setAmbientEnabled(false);
      return false;
    }
  }, [applyGain, ensureAmbientGraph]);

  const stopAmbient = useCallback(() => {
    ambientEnabledRef.current = false;
    setAmbientEnabled(false);
    applyGain(0, false);
    if (ctxRef.current && ctxRef.current.state === 'running') {
      void ctxRef.current.suspend().catch(() => {});
    }
  }, [applyGain]);

  const toggleAmbient = useCallback(async () => {
    if (ambientEnabledRef.current) {
      stopAmbient();
      return false;
    }
    return startAmbient();
  }, [startAmbient, stopAmbient]);

  const setVolume = useCallback(
    (next) => {
      const clamped = Math.max(0, Math.min(1, Number(next) || 0));
      volumeRef.current = clamped;
      setVolumeState(clamped);
      applyGain(clamped, duckedRef.current);
    },
    [applyGain],
  );

  const stopVoice = useCallback(() => {
    const track = voiceAudioRef.current;
    if (track) {
      track.pause?.();
      try {
        track.currentTime = 0;
      } catch {
        // Ignore uninitialized audio element
      }
    }
    duckedRef.current = false;
    setVoicePlaying(false);
    setActiveVoiceId(null);
    setCurrentTime(0);
    setDuration(0);
    applyGain(volumeRef.current, false);
  }, [applyGain]);

  const seekVoice = useCallback((seconds) => {
    const track = voiceAudioRef.current;
    if (!track) return;
    const next = Math.max(0, Number(seconds) || 0);
    try {
      track.currentTime = next;
      setCurrentTime(next);
    } catch {
      // Ignore seek failures before metadata loads
    }
  }, []);

  const toggleVoice = useCallback(
    async (id, src) => {
      if (!src) return false;

      if (activeVoiceId === id && voiceAudioRef.current) {
        if (voicePlaying) {
          voiceAudioRef.current.pause?.();
          duckedRef.current = false;
          setVoicePlaying(false);
          applyGain(volumeRef.current, false);
          return false;
        }
        try {
          duckedRef.current = true;
          applyGain(volumeRef.current, true);
          await voiceAudioRef.current.play?.();
          setVoicePlaying(true);
          return true;
        } catch {
          duckedRef.current = false;
          setVoicePlaying(false);
          setFailedVoiceIds((prev) => new Set(prev).add(id));
          applyGain(volumeRef.current, false);
          return false;
        }
      }

      // Single-channel guarantee: stop any existing recording before starting another
      if (voiceAudioRef.current) {
        voiceAudioRef.current.onended = null;
        voiceAudioRef.current.onerror = null;
        voiceAudioRef.current.ontimeupdate = null;
        voiceAudioRef.current.onloadedmetadata = null;
        voiceAudioRef.current.pause?.();
      }

      const track = new Audio(src);
      track.preload = 'metadata';
      voiceAudioRef.current = track;
      duckedRef.current = true;
      setCurrentTime(0);
      setDuration(0);
      applyGain(volumeRef.current, true);

      track.onloadedmetadata = () => {
        if (Number.isFinite(track.duration)) {
          setDuration(track.duration);
        }
      };
      track.ontimeupdate = () => {
        setCurrentTime(track.currentTime || 0);
        if (Number.isFinite(track.duration) && track.duration > 0) {
          setDuration(track.duration);
        }
      };
      track.onended = () => {
        duckedRef.current = false;
        setVoicePlaying(false);
        setActiveVoiceId(null);
        setCurrentTime(0);
        applyGain(volumeRef.current, false);
      };
      track.onerror = () => {
        duckedRef.current = false;
        setVoicePlaying(false);
        setActiveVoiceId(null);
        setCurrentTime(0);
        setDuration(0);
        setFailedVoiceIds((prev) => new Set(prev).add(id));
        applyGain(volumeRef.current, false);
      };

      try {
        setActiveVoiceId(id);
        await track.play?.();
        setVoicePlaying(true);
        return true;
      } catch {
        duckedRef.current = false;
        setVoicePlaying(false);
        setActiveVoiceId(null);
        setFailedVoiceIds((prev) => new Set(prev).add(id));
        applyGain(volumeRef.current, false);
        return false;
      }
    },
    [activeVoiceId, applyGain, voicePlaying],
  );

  const handleVisibilityPause = useCallback((hidden) => {
    if (hidden) {
      if (ctxRef.current && ctxRef.current.state === 'running') {
        void ctxRef.current.suspend().catch(() => {});
      }
      if (voiceAudioRef.current && !voiceAudioRef.current.paused) {
        voiceAudioRef.current.pause?.();
        setVoicePlaying(false);
      }
    } else if (ambientEnabledRef.current && ctxRef.current?.state === 'suspended') {
      void ctxRef.current.resume().catch(() => {});
    }
  }, []);

  useEffect(() => {
    return () => {
      ambientEnabledRef.current = false;
      if (voiceAudioRef.current) {
        voiceAudioRef.current.onended = null;
        voiceAudioRef.current.onerror = null;
        voiceAudioRef.current.ontimeupdate = null;
        voiceAudioRef.current.onloadedmetadata = null;
        voiceAudioRef.current.pause?.();
        voiceAudioRef.current = null;
      }
      if (noiseSourceRef.current) {
        try {
          noiseSourceRef.current.stop();
        } catch {
          // Ignore already stopped source
        }
        noiseSourceRef.current = null;
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  return {
    ambientEnabled,
    volume,
    activeVoiceId,
    voicePlaying,
    currentTime,
    duration,
    failedVoiceIds,
    startAmbient,
    stopAmbient,
    toggleAmbient,
    setVolume,
    toggleVoice,
    seekVoice,
    stopVoice,
    handleVisibilityPause,
  };
}
