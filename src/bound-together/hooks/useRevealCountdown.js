import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCountdownParts, getJourneyProgress, parseRevealTimestamp } from '../utils/timeFormat.js';

function readPersistedUnlock(storageKey, targetIso) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed?.unlocked === true && parsed?.target === targetIso;
  } catch {
    return false;
  }
}

function writePersistedUnlock(storageKey, targetIso) {
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ unlocked: true, target: targetIso, unlockedAt: new Date().toISOString() }),
    );
  } catch {
    // Storage may be unavailable in private browsing contexts; absolute time still unlocks properly.
  }
}

function readDevPreviewParam() {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('preview');
  if (param === 'story' || param === 'countdown') return param;
  return null;
}

/**
 * Manages the absolute 12-hour two-stage presentation gate:
 *   Stage One: 11:11 AM Philippine Standard Time teaser (sealed envelope, spoiler-free)
 *   Stage Two: 11:11 PM Philippine Standard Time reveal (auto-unlocks, never restarts)
 *
 * Production builds never expose preview controls and ignore `?preview=`.
 */
export function useRevealCountdown({ teaserStartIso, revealTimestampIso, unlockStorageKey }) {
  const startMs = useMemo(
    () => (teaserStartIso ? parseRevealTimestamp(teaserStartIso) : parseRevealTimestamp(revealTimestampIso) - 43_200_000),
    [teaserStartIso, revealTimestampIso],
  );
  const targetMs = useMemo(() => parseRevealTimestamp(revealTimestampIso), [revealTimestampIso]);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [persistedUnlock, setPersistedUnlock] = useState(() =>
    typeof window !== 'undefined' ? readPersistedUnlock(unlockStorageKey, revealTimestampIso) : false,
  );
  const [devPreviewMode, setDevPreviewModeState] = useState(() => readDevPreviewParam());
  const [justUnlockedLive, setJustUnlockedLive] = useState(false);

  const timeParts = useMemo(() => getCountdownParts(nowMs, targetMs), [nowMs, targetMs]);
  const journey = useMemo(() => getJourneyProgress(nowMs, startMs, targetMs), [nowMs, startMs, targetMs]);
  const naturallyUnlocked = persistedUnlock || timeParts.isUnlocked;
  const prevNaturallyUnlockedRef = useRef(naturallyUnlocked);

  useEffect(() => {
    if (naturallyUnlocked) {
      if (!prevNaturallyUnlockedRef.current) {
        setJustUnlockedLive(true);
      }
      prevNaturallyUnlockedRef.current = true;
      writePersistedUnlock(unlockStorageKey, revealTimestampIso);
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const nextNow = Date.now();
      setNowMs(nextNow);
      if (nextNow >= targetMs) {
        setJustUnlockedLive(true);
        prevNaturallyUnlockedRef.current = true;
        setPersistedUnlock(true);
        writePersistedUnlock(unlockStorageKey, revealTimestampIso);
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [naturallyUnlocked, revealTimestampIso, targetMs, unlockStorageKey]);

  const setDevPreviewMode = useCallback(mode => {
    if (!import.meta.env.DEV) return;
    setDevPreviewModeState(mode === 'story' || mode === 'countdown' ? mode : null);
  }, []);

  const isDevPreviewAvailable = Boolean(import.meta.env.DEV);
  const isUnlocked =
    isDevPreviewAvailable && devPreviewMode === 'countdown'
      ? false
      : isDevPreviewAvailable && devPreviewMode === 'story'
        ? true
        : naturallyUnlocked;

  return {
    isUnlocked,
    justUnlockedLive,
    countdown: timeParts,
    journey,
    isDevPreviewAvailable,
    devPreviewMode: isDevPreviewAvailable ? devPreviewMode : null,
    setDevPreviewMode,
  };
}
