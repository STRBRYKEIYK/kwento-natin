import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../media.js';

export const MAY_ILAW_MUSIC = {
  src: mediaUrl('/assets/may-ilaw/simple.mp3'),
  title: 'Simple',
  artist: 'IV OF SPADES',
  coverArtist: 'Chico',
};

// One recording survives scene changes; playback begins only from a user gesture.
export function useMayIlawAudio() {
  const trackRef = useRef(null);
  const ctxRef = useRef(null);
  const requestRef = useRef(0);
  const [enabled, setEnabled] = useState(false);

  const ensureTrack = useCallback(() => {
    if (!trackRef.current) {
      const track = new Audio(MAY_ILAW_MUSIC.src);
      track.loop = true;
      track.preload = 'none';
      track.volume = 0.45;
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

  const playChime = useCallback((freq = 523.25) => {
    if (!trackRef.current || trackRef.current.paused) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = ctxRef.current || (ctxRef.current = new AudioCtx());
      if (ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.025, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.4);
    } catch {
      // Optional chimes must never interrupt the recording.
    }
  }, []);

  const toggle = useCallback(async () => {
    if (enabled) stop();
    else await start();
  }, [enabled, start, stop]);

  useEffect(() => () => {
    requestRef.current += 1;
    const track = trackRef.current;
    if (track) {
      track.onplaying = null;
      track.onpause = null;
      track.onerror = null;
      track.pause();
      track.removeAttribute('src');
      track.load();
      trackRef.current = null;
    }
    const ctx = ctxRef.current;
    if (ctx) {
      void ctx.close().catch(() => {});
      ctxRef.current = null;
    }
  }, []);

  return { enabled, start, stop, toggle, playChime };
}
