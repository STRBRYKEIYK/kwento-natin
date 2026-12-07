import { useCallback, useEffect, useRef, useState } from 'react';

const MOUNTED = new Set(['mounted', 'ready', 'playing', 'paused', 'ended', 'error']);
const PLAYABLE = new Set(['ready', 'paused', 'ended', 'error']);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function usePlakaPlayer(track) {
  const audioRef = useRef(null);
  const phaseRef = useRef('loading');
  const requestRef = useRef(0);
  const busyRef = useRef(false);
  const aliveRef = useRef(true);
  const [phase, setPhase] = useState('loading');
  const [sceneStatus, setSceneStatus] = useState('loading');
  const [audioStatus, setAudioStatus] = useState(track.audioSrc ? 'loading' : 'pending');
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [needleDown, setNeedleDown] = useState(false);
  const [volume, storeVolume] = useState(() => {
    try {
      const saved = sessionStorage.getItem('chico-records-volume');
      return saved !== null && Number.isFinite(Number(saved)) ? clamp(Number(saved), 0, 1) : 0.7;
    } catch { return 0.7; }
  });
  const audioAvailable = Boolean(track.audioSrc);
  const changeBusy = useCallback(value => {
    busyRef.current = value;
    setBusy(value);
  }, []);
  const changePhase = useCallback(next => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const finishScene = useCallback(status => {
    setSceneStatus(status);
    if (phaseRef.current === 'loading') changePhase('sealed');
  }, [changePhase]);
  const onSceneReady = useCallback(() => finishScene('ready'), [finishScene]);
  const onSceneFallback = useCallback(() => finishScene('fallback'), [finishScene]);

  useEffect(() => {
    aliveRef.current = true;
    const audio = audioRef.current;
    if (!audio) return undefined;
    audio.volume = volume;
    const updateTime = () => {
      setCurrentTime(Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const ready = () => { setAudioStatus('ready'); updateTime(); };
    const playing = () => {
      if (!MOUNTED.has(phaseRef.current)) { audio.pause(); return; }
      changeBusy(false);
      setError(null);
      setAudioStatus('ready');
      setNeedleDown(true);
      changePhase('playing');
    };
    const pause = () => {
      changeBusy(false);
      setNeedleDown(false);
      updateTime();
      if (phaseRef.current === 'playing') changePhase('paused');
    };
    const ended = () => {
      requestRef.current += 1;
      changeBusy(false);
      setNeedleDown(false);
      updateTime();
      changePhase('ended');
    };
    const failed = () => {
      requestRef.current += 1;
      audio.pause();
      changeBusy(false);
      setNeedleDown(false);
      setAudioStatus('error');
      setError('Hindi ma-load ang awit. Subukan ulit kapag handa ka na.');
      if (MOUNTED.has(phaseRef.current)) changePhase('error');
    };
    const events = { loadedmetadata: ready, canplay: ready, durationchange: updateTime,
      playing, pause, ended, seeking: updateTime, seeked: updateTime, timeupdate: updateTime, error: failed };
    for (const [event, listener] of Object.entries(events)) audio.addEventListener(event, listener);
    if (audioAvailable && audio.readyState >= 1) ready();
    return () => {
      aliveRef.current = false;
      requestRef.current += 1;
      for (const [event, listener] of Object.entries(events)) audio.removeEventListener(event, listener);
      audio.pause();
    };
    // Volume updates have their own effect; they must not reattach media listeners or pause playback.
  }, [audioAvailable, track.audioSrc, changePhase, changeBusy]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
    try { sessionStorage.setItem('chico-records-volume', String(volume)); } catch { /* Storage is optional. */ }
  }, [volume]);

  const openSleeve = useCallback(() => {
    if (phaseRef.current === 'sealed') changePhase('opened');
  }, [changePhase]);
  const mountRecord = useCallback(() => {
    if (phaseRef.current === 'opened') changePhase('mounted');
  }, [changePhase]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audioAvailable || !audio || !PLAYABLE.has(phaseRef.current) || busyRef.current) return;
    const request = ++requestRef.current;
    if (audio.ended || phaseRef.current === 'ended') { audio.currentTime = 0; setCurrentTime(0); }
    changeBusy(true);
    setError(null);
    try {
      await audio.play();
      // The media's playing event controls phase; a resolved promise alone never spins the record.
      if (!aliveRef.current) { audio.pause(); return; }
      if (request !== requestRef.current) return;
      changeBusy(false);
    } catch (cause) {
      if (!aliveRef.current || request !== requestRef.current) return;
      changeBusy(false);
      setNeedleDown(false);
      if (cause?.name !== 'AbortError') {
        setError('Pindutin muli ang play para simulan ang awit.');
        changePhase('error');
      }
    }
  }, [audioAvailable, changePhase, changeBusy]);

  const lowerNeedle = useCallback(() => {
    if (phaseRef.current !== 'mounted') return;
    changePhase('ready');
    setNeedleDown(audioAvailable);
    if (audioAvailable) void play();
  }, [audioAvailable, changePhase, play]);

  const togglePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audioAvailable || !audio || !MOUNTED.has(phaseRef.current)) return;
    if (busyRef.current || !audio.paused) {
      requestRef.current += 1;
      audio.pause();
      changeBusy(false);
      setNeedleDown(false);
      if (phaseRef.current === 'playing') changePhase('paused');
    } else if (phaseRef.current === 'mounted') lowerNeedle();
    else void play();
  }, [audioAvailable, changeBusy, changePhase, lowerNeedle, play]);

  const seek = useCallback(seconds => {
    const audio = audioRef.current;
    if (!audioAvailable || !audio || !MOUNTED.has(phaseRef.current) || !Number.isFinite(seconds) || !Number.isFinite(audio.duration)) return;
    audio.currentTime = clamp(seconds, 0, audio.duration);
    setCurrentTime(audio.currentTime);
    if (phaseRef.current === 'ended') changePhase('paused');
  }, [audioAvailable, changePhase]);
  const setVolume = useCallback(value => {
    if (Number.isFinite(value)) storeVolume(clamp(value, 0, 1));
  }, []);
  const retryAudio = useCallback(() => {
    if (!audioAvailable || !audioRef.current) return;
    requestRef.current += 1;
    audioRef.current.pause();
    changeBusy(false);
    setNeedleDown(false);
    setError(null);
    setCurrentTime(0);
    setDuration(0);
    setAudioStatus('loading');
    if (MOUNTED.has(phaseRef.current)) changePhase('ready');
    audioRef.current.load();
  }, [audioAvailable, changePhase, changeBusy]);

  return { phase, sceneStatus, audioStatus, audioRef, duration, currentTime, volume, busy, error,
    needleDown, audioAvailable, openSleeve, mountRecord, lowerNeedle, togglePlayback, seek,
    setVolume, retryAudio, onSceneReady, onSceneFallback };
}
