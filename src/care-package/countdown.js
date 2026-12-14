export const MANILA_TZ = 'Asia/Manila';

export function parseTargetMs(targetAt) {
  if (!targetAt || typeof targetAt !== 'string') return null;
  const ms = Date.parse(targetAt);
  return Number.isFinite(ms) ? ms : null;
}

export function deriveMysteryState(record, authoritativeNowMs) {
  const targetMs = parseTargetMs(record?.targetAt);
  if (targetMs === null) return 'UNSCHEDULED';
  if (record?.archived === true) return 'ARCHIVED';
  if (authoritativeNowMs < targetMs) return 'COUNTING_DOWN';
  if (record?.released === true) return 'RELEASED';
  return 'AWAITING_CHICO';
}

export function computeRemainingMs(targetAt, authoritativeNowMs) {
  const targetMs = parseTargetMs(targetAt);
  if (targetMs === null) return null;
  return Math.max(0, targetMs - authoritativeNowMs);
}

export function splitDuration(ms) {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) {
    return { days: '--', hours: '--', minutes: '--', seconds: '--' };
  }
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(clamped / 86400);
  const hours = Math.floor((clamped % 86400) / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}

export function formatManilaAppointment(targetAt) {
  const ms = parseTargetMs(targetAt);
  if (ms === null) return '';
  const datePart = new Intl.DateTimeFormat('en-PH', {
    timeZone: MANILA_TZ,
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(ms));
  const timePart = new Intl.DateTimeFormat('en-PH', {
    timeZone: MANILA_TZ,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(ms));
  return `${datePart} · ${timePart} PHT`;
}
