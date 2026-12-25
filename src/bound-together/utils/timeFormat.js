/**
 * Pure countdown utilities for Bound Together by Faith.
 * All reveal comparisons operate on epoch milliseconds parsed from explicit ISO offsets (+08:00).
 */
export function parseRevealTimestamp(isoString) {
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) {
    throw new Error(`Invalid reveal timestamp ISO string: ${isoString}`);
  }
  return ms;
}

export function pad2(value) {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function getCountdownParts(nowMs, targetMs) {
  const rawDiff = targetMs - nowMs;
  if (rawDiff <= 0) {
    return {
      isUnlocked: true,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      showDays: false,
    };
  }

  const totalSeconds = Math.ceil(rawDiff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isUnlocked: false,
    totalMs: rawDiff,
    days,
    hours,
    minutes,
    seconds,
    showDays: days > 0,
  };
}

/**
 * Computes the absolute 12-hour journey phase and progress ratio
 * between Stage One (`11:11 AM PST`) and Stage Two (`11:11 PM PST`).
 */
export function getJourneyProgress(nowMs, startMs, targetMs) {
  if (nowMs >= targetMs) {
    return { phase: 'unlocked', progressRatio: 1 };
  }
  if (nowMs < startMs) {
    return { phase: 'pre-teaser', progressRatio: 0 };
  }
  const span = Math.max(1, targetMs - startMs);
  const ratio = Math.min(1, Math.max(0, (nowMs - startMs) / span));
  return { phase: 'waiting', progressRatio: ratio };
}
