import { EVENT } from './content.js';

export const DAY_TARGET = Date.parse(EVENT.dayStart);
export const SECRET_TARGET = Date.parse(EVENT.secretUnlock);
export const SCREENING_TARGET = Date.parse(EVENT.screeningStart);
export const EVENT_END = Date.parse(EVENT.endsAt);

export function remaining(target, now) {
  if (!Number.isFinite(target) || !Number.isFinite(now)) throw new TypeError('A valid target and current time are required');
  const totalSeconds = Math.max(0, Math.ceil((target - now) / 1000));
  return { totalSeconds, days: Math.floor(totalSeconds / 86400), hours: Math.floor(totalSeconds / 3600) % 24, minutes: Math.floor(totalSeconds / 60) % 60, seconds: totalSeconds % 60 };
}

export function clockState(now) {
  return {
    now,
    day: remaining(DAY_TARGET, now),
    secret: remaining(SECRET_TARGET, now),
    secretReady: now >= SECRET_TARGET,
    screening: remaining(SCREENING_TARGET, now),
    phase: now > EVENT_END ? 'memory' : now >= SCREENING_TARGET ? 'showtime' : now >= DAY_TARGET ? 'date-day' : 'countdown',
  };
}

// Performance time avoids wall-clock jumps between synchronizations. Long-suspended
// devices recalibrate immediately on visibility/online; offline uses wall time.
export function synchronizedNow(anchor, wallNow, monotonicNow) {
  return anchor ? anchor.serverNow + Math.max(0, monotonicNow - anchor.monotonic) : wallNow;
}
