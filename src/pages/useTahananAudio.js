import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../media.js';
import { TAHANAN_SONGS } from './tahananData.js';

export function useTahananAudio() {
  const [selectedTrack, setSelectedTrack] = useState(TAHANAN_SONGS[0]);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const audioRef = useRef(null);
  const trackRef = useRef(TAHANAN_SONGS[0]);
  const requestRef = useRef(0);
  const wantsPlay = useRef(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.src = mediaUrl(trackRef.current.src);
    audioRef.current = audio;
    const events = {
      play: () => {
        if (!wantsPlay.current) { audio.pause(); return; }
        setPlaying(true);
        setStatus('playing');
      },
      pause: () => { setPlaying(false); },
      waiting: () => { if (wantsPlay.current) setStatus('loading'); },
      canplay: () => { if (wantsPlay.current && !audio.paused) setStatus('playing'); },
      loadedmetadata: () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0),
      timeupdate: () => setCurrentTime(Number.isFinite(audio.currentTime) ? audio.currentTime : 0),
      ended: () => {
        ++requestRef.current;
        wantsPlay.current = false;
        setPlaying(false);
        setStatus('paused');
      },
      error: () => {
        ++requestRef.current;
        wantsPlay.current = false;
        audio.pause();
        setPlaying(false);
        setStatus('error');
        setError('Hindi ma-load ang kanta. Subukan ulit o pumili ng ibang kanta.');
      },
    };
    for (const [name, handler] of Object.entries(events)) audio.addEventListener(name, handler);
    return () => {
      ++requestRef.current;
      wantsPlay.current = false;
      audioRef.current = null;
      for (const [name, handler] of Object.entries(events)) audio.removeEventListener(name, handler);
      audio.pause();
      if (typeof audio.removeAttribute === 'function') audio.removeAttribute('src');
      else audio.src = '';
      audio.load();
    };
  }, []);

  const selectTrack = useCallback(id => {
    const track = TAHANAN_SONGS.find(item => item.id === id);
    if (!track) return;
    ++requestRef.current;
    wantsPlay.current = false;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.src = mediaUrl(track.src);
    }
    trackRef.current = track;
    setSelectedTrack(track);
    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
    setError('');
    setStatus('idle');
  }, []);

  const togglePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const request = ++requestRef.current;
    if (wantsPlay.current) {
      wantsPlay.current = false;
      audio.pause();
      setPlaying(false);
      setStatus('paused');
      return;
    }
    wantsPlay.current = true;
    setError('');
    setStatus('loading');
    if (audio.error) audio.load();
    if (audio.ended) audio.currentTime = 0;
    // Call play within the click/keyboard gesture, before awaiting its result.
    Promise.resolve(audio.play()).then(() => {
      if (audioRef.current !== audio || !wantsPlay.current) { audio.pause(); return; }
      if (request !== requestRef.current) return;
      setPlaying(true);
      setStatus('playing');
    }).catch(reason => {
      if (request !== requestRef.current || audioRef.current !== audio) return;
      wantsPlay.current = false;
      setPlaying(false);
      setStatus('error');
      setError(reason.name === 'NotAllowedError'
        ? 'Pindutin ang play para simulan ang kanta.'
        : 'Hindi ma-play ang kanta. Subukan ulit o pumili ng ibang kanta.');
    });
  }, []);

  const seek = useCallback(seconds => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds) || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration, seconds));
    setCurrentTime(audio.currentTime);
  }, []);

  const retry = useCallback(() => {
    ++requestRef.current;
    wantsPlay.current = false;
    const audio = audioRef.current;
    if (audio) { audio.pause(); audio.load(); }
    setPlaying(false);
    setError('');
    setStatus('idle');
  }, []);

  return { selectedTrack, selectTrack, playing, togglePlayback, currentTime, duration, seek, status, error, retry };
}
