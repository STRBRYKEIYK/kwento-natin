import { TARGET_TIMESTAMP_MS } from '../config/experienceConfig.js';

export const EXPERIENCE_STATES = Object.freeze({
  INTRODUCTION: 'INTRODUCTION',
  MEMORY_EXPLORATION: 'MEMORY_EXPLORATION',
  PRE_MIDNIGHT: 'PRE_MIDNIGHT',
  FINAL_MINUTE: 'FINAL_MINUTE',
  FINAL_TEN_SECONDS: 'FINAL_TEN_SECONDS',
  MIDNIGHT_TRANSITION: 'MIDNIGHT_TRANSITION',
  POST_MIDNIGHT: 'POST_MIDNIGHT',
  NEW_YEAR_LETTER: 'NEW_YEAR_LETTER',
  FUTURE_CHAPTER: 'FUTURE_CHAPTER',
  FINAL_SCENE: 'FINAL_SCENE',
});

/**
 * Pure countdown calculation strictly anchored to the absolute Philippine
 * Standard Time target (2027-01-01T00:00:00+08:00). Never derives midnight
 * from the visitor's local timezone.
 */
export function computeCountdown(nowMs, targetMs = TARGET_TIMESTAMP_MS) {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  const safeTarget = Number.isFinite(targetMs) ? targetMs : TARGET_TIMESTAMP_MS;
  const remainingMs = Math.max(0, safeTarget - safeNow);
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor(totalSeconds / 3600) % 24;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;

  return {
    remainingMs,
    totalSeconds,
    days,
    hours,
    minutes,
    seconds,
    isFinalFiveMinutes: remainingMs > 0 && remainingMs <= 300_000,
    isFinalMinute: remainingMs > 0 && remainingMs <= 60_000,
    isFinalTenSeconds: remainingMs > 0 && remainingMs <= 10_000,
    isMidnightReached: remainingMs === 0,
  };
}

/**
 * Deterministic state derivation for the ten explicit experience states.
 */
export function deriveExperienceState({
  introComplete = false,
  activeAct = 'act-1',
  countdown,
  isTransitionPlaying = false,
  hasOpenedNewYearLetter = false,
}) {
  if (isTransitionPlaying) return EXPERIENCE_STATES.MIDNIGHT_TRANSITION;

  if (countdown?.isMidnightReached) {
    if (activeAct === 'act-10') return EXPERIENCE_STATES.FINAL_SCENE;
    if (activeAct === 'act-8' || activeAct === 'act-9') return EXPERIENCE_STATES.FUTURE_CHAPTER;
    if (activeAct === 'act-7' || hasOpenedNewYearLetter) return EXPERIENCE_STATES.NEW_YEAR_LETTER;
    return EXPERIENCE_STATES.POST_MIDNIGHT;
  }

  if (countdown?.isFinalTenSeconds) return EXPERIENCE_STATES.FINAL_TEN_SECONDS;
  if (countdown?.isFinalMinute) return EXPERIENCE_STATES.FINAL_MINUTE;

  if (!introComplete) return EXPERIENCE_STATES.INTRODUCTION;

  if (activeAct === 'act-2' || activeAct === 'act-3' || activeAct === 'act-4') {
    return EXPERIENCE_STATES.MEMORY_EXPLORATION;
  }

  return EXPERIENCE_STATES.PRE_MIDNIGHT;
}

export function padTwo(value) {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}
