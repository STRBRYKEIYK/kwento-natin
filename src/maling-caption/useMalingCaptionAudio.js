import { useCallback, useEffect, useRef, useState } from 'react';
import { MALING_CAPTION_ASSETS } from './content.js';

export const MALING_CAPTION_MUSIC = MALING_CAPTION_ASSETS.acousticCover;

/**
 * Optional playback for Chico's acoustic cover of "The Woman I Love".
 * Strictly OFF by default and starts only on explicit user interaction.
 */
export function useMalingCaptionAudio() {
  const trackRef = useRef(null);
  const requestRef = useRef(0);
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolumeState] = useState(0.55);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);

  const ensureTrack = useCallback(() => {
    if (!trackRef.current) {
      const track = new Audio(MALING_CAPTION_MUSIC.src);
      track.loop = true;
      track.preload = 'none';
      track.volume = volume;
      track.onplaying = () => {
        setError(false);
        setEnabled(true);
      };
      track.onpause = () => setEnabled(false);
      track.onerror = () => {
        setEnabled(false);
        setError(true);
      };
      track.ontimeupdate = () => {
        const nextTime = Number(track.currentTime);
        if (Number.isFinite(nextTime)) setCurrentTime(nextTime);
      };
      track.onloadedmetadata = () => {
        const nextDuration = Number(track.duration);
        if (Number.isFinite(nextDuration) && nextDuration > 0) setDuration(nextDuration);
      };
      trackRef.current = track;
    }
    return trackRef.current;
  }, [volume]);

  const start = useCallback(async () => {
    const track = ensureTrack();
    track.volume = volume;
    const request = ++requestRef.current;
    try {
      await track.play();
      if (request !== requestRef.current) return false;
      setError(false);
      setEnabled(true);
      return true;
    } catch {
      if (request === requestRef.current) {
        setEnabled(false);
      }
      return false;
    }
  }, [ensureTrack, volume]);

  const stop = useCallback(() => {
    requestRef.current += 1;
    trackRef.current?.pause();
    setEnabled(false);
  }, []);

  const toggle = useCallback(async () => {
    if (enabled) {
      stop();
      return false;
    }
    return start();
  }, [enabled, start, stop]);

  const setVolume = useCallback((nextValue) => {
    const clamped = Math.max(0, Math.min(1, Number(nextValue)));
    const safeVolume = Number.isFinite(clamped) ? clamped : 0.55;
    setVolumeState(safeVolume);
    if (trackRef.current) {
      trackRef.current.volume = safeVolume;
    }
  }, []);

  useEffect(
    () => () => {
      requestRef.current += 1;
      const track = trackRef.current;
      if (track) {
        track.onplaying = null;
        track.onpause = null;
        track.onerror = null;
        track.ontimeupdate = null;
        track.onloadedmetadata = null;
        track.pause();
        track.removeAttribute('src');
        track.load?.();
        trackRef.current = null;
      }
    },
    [],
  );

  return {
    enabled,
    error,
    volume,
    currentTime,
    duration,
    start,
    stop,
    toggle,
    setVolume,
  };
}
