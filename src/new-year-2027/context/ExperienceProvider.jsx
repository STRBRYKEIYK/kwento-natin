import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { EXPERIENCE_CONFIG } from '../config/experienceConfig.js';
import { CHAPTERS } from '../data/chaptersData.js';
import { deriveExperienceState } from '../state/experienceStateMachine.js';
import { useCountdownEngine } from '../hooks/useCountdownEngine.js';
import { useAudioController } from '../hooks/useAudioController.js';
import { usePerformanceManager } from '../hooks/usePerformanceManager.js';

const ExperienceContext = createContext(null);

function readStringArray(key) {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(v => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable in private browsing.
  }
}

function readBool(key) {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function perfNow() {
  return typeof globalThis.performance?.now === 'function' ? globalThis.performance.now() : Date.now();
}

export function ExperienceProvider({ children }) {
  const countdownEngine = useCountdownEngine();
  const { countdown, isDevPreviewAvailable, devPresetId, setDevPreset } = countdownEngine;
  const performance = usePerformanceManager();

  const [introComplete, setIntroComplete] = useState(false);
  const [activeAct, setActiveAct] = useState('act-1');
  const [visitedMemories, setVisitedMemories] = useState(() => readStringArray(EXPERIENCE_CONFIG.storageKeys.memoriesVisited));
  const [readLetters, setReadLetters] = useState(() => readStringArray(EXPERIENCE_CONFIG.storageKeys.lettersRead));
  const [isReadingLetter, setIsReadingLetter] = useState(false);
  const [tenSecondOptIn, setTenSecondOptIn] = useState(false);
  const [tenSecondDismissed, setTenSecondDismissed] = useState(false);

  const [isTransitionPlaying, setIsTransitionPlaying] = useState(false);
  const [hasCompletedTransition, setHasCompletedTransition] = useState(() => readBool(EXPERIENCE_CONFIG.storageKeys.midnightSeen));
  const [hasOpenedNewYearLetter, setHasOpenedNewYearLetter] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  // Post-midnight production-safe Countdown Replay state ('none' | 'final-minute' | 'final-ten')
  const [replayMode, setReplayMode] = useState('none');
  const [replayRemainingSec, setReplayRemainingSec] = useState(0);
  const [replayRemainingMs, setReplayRemainingMs] = useState(0);
  const replayEndPerfRef = useRef(0);
  const replayLastTickRef = useRef(null);

  // Guard against duplicate midnight transitions in the active session.
  const hasTriggeredMidnightRef = useRef(countdown.isMidnightReached);
  const wasPreMidnightRef = useRef(!countdown.isMidnightReached);
  const arrivedPostMidnightRef = useRef(countdown.isMidnightReached);

  const activeChapter = useMemo(
    () => CHAPTERS.find(c => c.id === activeAct) || CHAPTERS[0],
    [activeAct],
  );
  const audioScene = isTransitionPlaying
    ? 'celebration'
    : replayMode !== 'none'
      ? 'countdown'
      : activeChapter.audioScene;
  const audio = useAudioController(audioScene);

  // Detect live crossing from pre-midnight to midnight (once per crossing).
  useEffect(() => {
    if (!countdown.isMidnightReached) {
      wasPreMidnightRef.current = true;
      hasTriggeredMidnightRef.current = false;
      setTenSecondDismissed(false);
      // Safety: never leave replay active before real midnight
      setReplayMode('none');
      setReplayRemainingSec(0);
      setReplayRemainingMs(0);
      return;
    }

    if (wasPreMidnightRef.current && !hasTriggeredMidnightRef.current) {
      hasTriggeredMidnightRef.current = true;
      wasPreMidnightRef.current = false;
      arrivedPostMidnightRef.current = false;
      setIsTransitionPlaying(true);
      setHasCompletedTransition(true);
      writeJson(EXPERIENCE_CONFIG.storageKeys.midnightSeen, 1);
      audio.playChime();
      setAnnouncement('Happy New Year! It is 12:00 AM, January 1, 2027 Philippine Standard Time. Your first love letter of 2027 is now unlocked.');
    } else if (!hasCompletedTransition) {
      setHasCompletedTransition(true);
      writeJson(EXPERIENCE_CONFIG.storageKeys.midnightSeen, 1);
    }
  }, [countdown.isMidnightReached, hasCompletedTransition, audio]);

  // Smooth monotonic countdown replay ticker (post-midnight only).
  useEffect(() => {
    if (replayMode === 'none') return undefined;

    const timer = window.setInterval(() => {
      const remMs = Math.max(0, replayEndPerfRef.current - perfNow());
      const remSec = Math.ceil(remMs / 1000);
      setReplayRemainingMs(remMs);
      setReplayRemainingSec(remSec);

      if (audio.enabled && replayLastTickRef.current !== remSec && remSec > 0) {
        replayLastTickRef.current = remSec;
        audio.playClockTick();
      }

      if (replayMode === 'final-minute' && remSec <= 10 && remSec > 0) {
        setReplayMode('final-ten');
        setAnnouncement('Entering final ten seconds of countdown replay.');
      }

      if (remMs <= 0) {
        window.clearInterval(timer);
        setReplayMode('none');
        setReplayRemainingSec(0);
        setReplayRemainingMs(0);
        replayLastTickRef.current = null;
        setIsTransitionPlaying(true);
        audio.playChime();
        setAnnouncement('Happy New Year! Replaying the 2026 to 2027 midnight transition.');
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [replayMode, audio]);

  // Subtle ticking in Act V live final minute when audio is enabled.
  const lastTickSecondRef = useRef(null);
  useEffect(() => {
    if (!audio.enabled || replayMode !== 'none') return;
    if (activeAct !== 'act-5' || countdown.isMidnightReached || !countdown.isFinalMinute) return;
    if (lastTickSecondRef.current !== countdown.seconds) {
      lastTickSecondRef.current = countdown.seconds;
      audio.playClockTick();
    }
  }, [audio, activeAct, replayMode, countdown.isMidnightReached, countdown.isFinalMinute, countdown.seconds]);

  const markMemoryVisited = useCallback(id => {
    setVisitedMemories(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      writeJson(EXPERIENCE_CONFIG.storageKeys.memoriesVisited, next);
      return next;
    });
  }, []);

  const markLetterRead = useCallback(id => {
    setReadLetters(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      writeJson(EXPERIENCE_CONFIG.storageKeys.lettersRead, next);
      return next;
    });
  }, []);

  const scrollToAct = useCallback((actId, { instant = false } = {}) => {
    const chapter = CHAPTERS.find(c => c.id === actId);
    if (!chapter) return;
    setActiveAct(actId);
    setAnnouncement(`Moved to Act ${chapter.roman}: ${chapter.title}.`);
    const target = document.getElementById(chapter.sectionId);
    if (target) {
      target.scrollIntoView({
        behavior: instant || performance.reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [performance.reducedMotion]);

  const completeIntro = useCallback(() => {
    setIntroComplete(true);
    try {
      window.localStorage.setItem(EXPERIENCE_CONFIG.storageKeys.introSeen, '1');
    } catch {
      // Ignore storage error.
    }
  }, []);

  const skipIntro = useCallback(() => {
    completeIntro();
    window.requestAnimationFrame(() => scrollToAct('act-2'));
  }, [completeIntro, scrollToAct]);

  const replayMidnightTransition = useCallback(() => {
    setReplayMode('none');
    setIsTransitionPlaying(true);
    audio.playChime();
    setAnnouncement('Replaying the transition from 2026 to 2027.');
  }, [audio]);

  const finishMidnightTransition = useCallback((goToLetter = false) => {
    setIsTransitionPlaying(false);
    if (goToLetter) {
      window.requestAnimationFrame(() => scrollToAct('act-7'));
    }
  }, [scrollToAct]);

  const startCountdownReplay = useCallback((seconds = 10) => {
    if (!countdown.isMidnightReached) return;
    const clamped = seconds > 10 ? 60 : 10;
    const mode = clamped > 10 ? 'final-minute' : 'final-ten';
    setIsTransitionPlaying(false);
    setTenSecondDismissed(false);
    replayEndPerfRef.current = perfNow() + clamped * 1000;
    replayLastTickRef.current = clamped;
    setReplayRemainingMs(clamped * 1000);
    setReplayRemainingSec(clamped);
    setReplayMode(mode);
    if (audio.enabled) audio.playClockTick();
    if (mode === 'final-minute') {
      window.requestAnimationFrame(() => scrollToAct('act-5'));
      setAnnouncement('Replaying the final minute countdown to 2027.');
    } else {
      setAnnouncement('Replaying the final ten seconds countdown to 2027.');
    }
  }, [countdown.isMidnightReached, audio, scrollToAct]);

  const jumpReplayToFinalTen = useCallback(() => {
    if (replayMode !== 'final-minute') return;
    replayEndPerfRef.current = perfNow() + 10_000;
    replayLastTickRef.current = 10;
    setReplayRemainingMs(10_000);
    setReplayRemainingSec(10);
    setReplayMode('final-ten');
    setAnnouncement('Jumped to final ten seconds of replay.');
  }, [replayMode]);

  const stopCountdownReplay = useCallback(() => {
    setReplayMode('none');
    setReplayRemainingSec(0);
    setReplayRemainingMs(0);
    replayLastTickRef.current = null;
    setAnnouncement('Countdown replay closed.');
  }, []);

  const experienceState = useMemo(() => deriveExperienceState({
    introComplete,
    activeAct,
    countdown,
    isTransitionPlaying,
    hasCompletedTransition,
    hasOpenedNewYearLetter,
  }), [introComplete, activeAct, countdown, isTransitionPlaying, hasCompletedTransition, hasOpenedNewYearLetter]);

  // Show the dedicated T-10 cinematic overlay for active replay OR live final 10s
  // (never forcibly interrupting an open letter during live countdown).
  const isReplayTenOverlay = replayMode === 'final-ten' && !isTransitionPlaying;
  const shouldShowFinalTenOverlay = Boolean(
    isReplayTenOverlay || (
      countdown.isFinalTenSeconds &&
      !tenSecondDismissed &&
      !isTransitionPlaying &&
      ((activeAct === 'act-5' && !isReadingLetter) || tenSecondOptIn)
    ),
  );

  const shouldShowFinalTenBanner = Boolean(
    countdown.isFinalTenSeconds &&
    !tenSecondDismissed &&
    !shouldShowFinalTenOverlay &&
    !isTransitionPlaying,
  );

  const value = useMemo(() => ({
    ...countdownEngine,
    experienceState,
    introComplete,
    completeIntro,
    skipIntro,
    activeAct,
    setActiveAct,
    scrollToAct,
    visitedMemories,
    markMemoryVisited,
    readLetters,
    markLetterRead,
    isReadingLetter,
    setIsReadingLetter,
    isTransitionPlaying,
    hasCompletedTransition,
    arrivedPostMidnight: arrivedPostMidnightRef.current,
    replayMidnightTransition,
    finishMidnightTransition,
    replayMode,
    replayRemainingSec,
    replayRemainingMs,
    startCountdownReplay,
    jumpReplayToFinalTen,
    stopCountdownReplay,
    hasOpenedNewYearLetter,
    setHasOpenedNewYearLetter,
    shouldShowFinalTenOverlay,
    shouldShowFinalTenBanner,
    isReplayTenOverlay,
    optInFinalTen: () => { setTenSecondOptIn(true); setTenSecondDismissed(false); },
    dismissFinalTen: () => {
      if (isReplayTenOverlay) stopCountdownReplay();
      else {
        setTenSecondDismissed(true);
        setTenSecondOptIn(false);
      }
    },
    audio,
    performance,
    announcement,
    isUnlocked: countdown.isMidnightReached,
    isDevPreviewAvailable,
    devPresetId,
    setDevPreset,
  }), [
    countdownEngine,
    experienceState,
    introComplete,
    completeIntro,
    skipIntro,
    activeAct,
    scrollToAct,
    visitedMemories,
    markMemoryVisited,
    readLetters,
    markLetterRead,
    isReadingLetter,
    isTransitionPlaying,
    hasCompletedTransition,
    replayMidnightTransition,
    finishMidnightTransition,
    replayMode,
    replayRemainingSec,
    replayRemainingMs,
    startCountdownReplay,
    jumpReplayToFinalTen,
    stopCountdownReplay,
    hasOpenedNewYearLetter,
    shouldShowFinalTenOverlay,
    shouldShowFinalTenBanner,
    isReplayTenOverlay,
    audio,
    performance,
    announcement,
    countdown.isMidnightReached,
    isDevPreviewAvailable,
    devPresetId,
    setDevPreset,
  ]);

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error('useExperience must be used inside ExperienceProvider');
  return ctx;
}
