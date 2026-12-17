import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../media.js';

export const PAHINGA_MUSIC = {
  src: mediaUrl('/assets/pahinga-muna/rainbow.mp3'),
  title: 'Rainbow',
  artist: 'South Border',
  coverArtist: 'Chico',
};

/**
 * Optional gentle background music (Chico's cover of Rainbow).
 * Starts strictly OFF and plays only on deliberate user interaction.
 */
export function usePahingaAudio() {
  const trackRef = useRef(null);
  const requestRef = useRef(0);
  const [enabled, setEnabled] = useState(false);

  const ensureTrack = useCallback(() => {
    if (!trackRef.current) {
      const track = new Audio(PAHINGA_MUSIC.src);
      track.loop = true;
      track.preload = 'none';
      track.volume = 0.42;
      track.onplaying = () => setEnabled(true);
      track.onpause = () => setEnabled(false);
      track.onerror = () => setEnabled(false);
      trackRef.current = track;
    }
    return trackRef.current;
  }, []);

  const start = useCallback(async () => {
    const track = ensureTrack();
    const request = ++requestRef.current;
    try {
      await track.play();
      if (request !== requestRef.current) return false;
      setEnabled(true);
      return true;
    } catch {
      if (request === requestRef.current) setEnabled(false);
      return false;
    }
  }, [ensureTrack]);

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

  useEffect(
    () => () => {
      requestRef.current += 1;
      const track = trackRef.current;
      if (track) {
        track.onplaying = null;
        track.onpause = null;
        track.onerror = null;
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
    start,
    stop,
    toggle,
  };
}
