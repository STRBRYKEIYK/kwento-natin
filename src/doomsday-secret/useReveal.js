import { useCallback, useEffect, useRef, useState } from 'react';
import { API_REVEAL_URL, SEEN_STORAGE_KEY } from './public-config.js';

const CEREMONY_DURATION_MS = 2300;

function prefersReducedMotion() {
  try {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

function readSeenFlag() {
  try {
    return window.localStorage?.getItem(SEEN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSeenFlag() {
  try {
    window.localStorage?.setItem(SEEN_STORAGE_KEY, '1');
  } catch {
    // Non-essential UI convenience only.
  }
}

export function useReveal({ releaseStatus, onServerLocked }) {
  const [stage, setStage] = useState('idle'); // 'idle' | 'requesting' | 'revealing' | 'revealed' | 'error'
  const [reveal, setReveal] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [hasSeenPreviously] = useState(() => readSeenFlag());

  const requestInFlightRef = useRef(false);
  const ceremonyTimerRef = useRef(null);
  const abortRef = useRef(null);

  const clearCeremonyTimer = useCallback(() => {
    if (ceremonyTimerRef.current) {
      clearTimeout(ceremonyTimerRef.current);
      ceremonyTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearCeremonyTimer();
      abortRef.current?.abort();
    };
  }, [clearCeremonyTimer]);

  const startCeremony = useCallback(() => {
    clearCeremonyTimer();
    if (prefersReducedMotion()) {
      setStage('revealed');
      return;
    }
    setStage('revealing');
    ceremonyTimerRef.current = setTimeout(() => {
      ceremonyTimerRef.current = null;
      setStage('revealed');
    }, CEREMONY_DURATION_MS);
  }, [clearCeremonyTimer]);

  const requestReveal = useCallback(async () => {
    if (releaseStatus !== 'ready' || requestInFlightRef.current) return;
    requestInFlightRef.current = true;
    setErrorMessage('');
    setStage('requesting');

    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(API_REVEAL_URL, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      });

      const data = await response.json().catch(() => null);

      if (response.status === 403 && data?.error === 'locked') {
        setReveal(null);
        setStage('idle');
        setErrorMessage('Wala pang 2:00 PM PHT sa server. Wait lang poo!');
        onServerLocked?.(data.serverNowMs, data.unlockAtMs);
        return;
      }

      if (!response.ok || !data?.ok || !data.reveal) {
        throw new Error('reveal_failed');
      }

      setReveal(data.reveal);
      writeSeenFlag();
      startCeremony();
    } catch (error) {
      if (error?.name === 'AbortError') {
        setErrorMessage('Medyo mabagal ang koneksyon. Subukan natin ulit.');
      } else {
        setErrorMessage('Hindi pa nabuksan ang vault. Subukan ulit po.');
      }
      setStage('error');
    } finally {
      clearTimeout(timeout);
      if (abortRef.current === controller) abortRef.current = null;
      requestInFlightRef.current = false;
    }
  }, [onServerLocked, releaseStatus, startCeremony]);

  const skipCeremony = useCallback(() => {
    clearCeremonyTimer();
    if (reveal) setStage('revealed');
  }, [clearCeremonyTimer, reveal]);

  const replayReveal = useCallback(() => {
    if (!reveal) return;
    startCeremony();
  }, [reveal, startCeremony]);

  return {
    stage,
    reveal,
    errorMessage,
    hasSeenPreviously,
    requestReveal,
    skipCeremony,
    replayReveal,
  };
}
