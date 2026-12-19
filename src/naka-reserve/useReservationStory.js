import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { libraryHref } from '../pages/libraryData.js';
import { MUSIC_SRC, SCENES, SHOWTIME } from './content.js';

const TARGET = Date.parse(SHOWTIME);
export function reservationCountdown(now = Date.now()) {
  const remaining = Math.max(0, TARGET - now);
  const minutesTotal = Math.ceil(remaining / 60000);
  const days = Math.floor(minutesTotal / 1440);
  const hours = Math.floor((minutesTotal % 1440) / 60);
  const minutes = minutesTotal % 60;
  const arrived = remaining === 0;
  return {
    arrived, days, hours, minutes,
    label: arrived
      ? 'Ang date na pinagplanuhan natin · December 23 · 2:45 PM'
      : `${days}d · ${hours}h · ${minutes}m — ang next date natin`,
  };
}

export function useReservationStory() {
  const location = useLocation();
  const navigate = useNavigate();
  const foundIndex = SCENES.findIndex(scene => `#${scene.id}` === location.hash);
  const sceneIndex = Math.max(0, foundIndex);
  const headingRef = useRef(null);
  const audioRef = useRef(null);
  const audioOperation = useRef(0);
  const previousLocation = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(() => reservationCountdown());

  useEffect(() => {
    const title = document.title;
    const theme = document.querySelector('meta[name="theme-color"]');
    const originalTheme = theme?.getAttribute('content');
    document.title = "Naka-Reserve Sa'yo. · 11:11";
    theme?.setAttribute('content', '#140f12');
    return () => {
      document.title = title;
      if (originalTheme !== null && originalTheme !== undefined) theme?.setAttribute('content', originalTheme);
      else theme?.removeAttribute('content');
    };
  }, []);

  useEffect(() => {
    if ((previousLocation.current !== null && previousLocation.current !== location.key) || (previousLocation.current === null && location.hash)) {
      headingRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    previousLocation.current = location.key;
  }, [location.key, location.hash]);

  useEffect(() => {
    let timer;
    const update = () => {
      const now = Date.now();
      setCountdown(reservationCountdown(now));
      if (now < TARGET) timer = setTimeout(update, Math.min(60000, TARGET - now));
    };
    update();
    const visible = () => {
      if (document.visibilityState === 'visible') { clearTimeout(timer); update(); }
    };
    document.addEventListener('visibilitychange', visible);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', visible); };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    return () => { audioOperation.current++; audio?.pause(); };
  }, []);

  const go = useCallback(id => {
    if (!SCENES.some(scene => scene.id === id)) return;
    navigate({ pathname: location.pathname, search: location.search, hash: `#${id}` });
  }, [navigate, location.pathname, location.search]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) { audioOperation.current++; audio.pause(); return; }
    const operation = ++audioOperation.current;
    setError('');
    try {
      audio.volume = 0.35;
      if (audio.error) audio.load();
      await audio.play();
    } catch {
      if (operation === audioOperation.current) {
        setPlaying(false);
        setError('Tahimik muna tayo. Puwede mong subukan ulit ang kanta.');
      }
    }
  };

  return {
    scene: SCENES[sceneIndex], sceneIndex, headingRef,
    next: () => go(SCENES[Math.min(SCENES.length - 1, sceneIndex + 1)].id),
    previous: () => go(SCENES[Math.max(0, sceneIndex - 1)].id),
    go, replay: () => go('intro'), backHref: libraryHref('/naka-reserve-sayo'), countdown,
    audio: {
      audioRef, src: MUSIC_SRC, playing, error, toggle,
      onPlay: () => { setPlaying(true); setError(''); },
      onPause: () => setPlaying(false), onEnded: () => setPlaying(false),
      onError: () => { setPlaying(false); setError('Tahimik muna tayo. Puwede mong subukan ulit ang kanta.'); },
    },
  };
}
