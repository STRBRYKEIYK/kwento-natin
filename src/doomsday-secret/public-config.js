export const EVENT_ZONE = 'Asia/Manila';
export const INVITATION_AT = '2026-12-22T23:11:00+08:00';
export const GIFT_UNLOCK_AT = '2026-12-23T14:00:00+08:00';
export const MOVIE_SHOWTIME = '2026-12-23T14:45:00+08:00';

export const INVITATION_MS = Date.parse(INVITATION_AT);
export const UNLOCK_MS = Date.parse(GIFT_UNLOCK_AT);
export const SHOWTIME_MS = Date.parse(MOVIE_SHOWTIME);

export const API_STATUS_URL = '/date/api/doomsday-secret/status';
export const API_REVEAL_URL = '/date/api/doomsday-secret/reveal';

export const SEEN_STORAGE_KEY = 'chica.doomsday-secret.seen';

const ASSET_BASE = '/scenes/doomsday-clock/';
export const SAFE_ART = Object.freeze({
  classicHall: `${ASSET_BASE}classic-doom-concept-poster.webp`,
  imperialHall: `${ASSET_BASE}god-emperor-doom-concept-poster.webp`,
  classicMetal: `${ASSET_BASE}classic-metal-surface.webp`,
  imperialMetal: `${ASSET_BASE}imperial-metal-surface.webp`,
  convergence: `${ASSET_BASE}midnight-convergence.webp`,
  convergenceMobile: `${ASSET_BASE}midnight-convergence-mobile.webp`,
});

export const LOCKED_COPY = Object.freeze({
  eyebrow: '11:11 PM · DECEMBER 22, 2026',
  title: 'THE DOOMSDAY SECRET',
  subtitle: "ISANG MUNTING SURPRISE PARA SA'YOOOO.",
  intro:
    "ASAWAAAA KOOOO!!! AKALA MO POO IKAW LANG MAY SURPRISE PARA BUKAS HAAAAA? MAY INIHANDA RIN ANG CHICOOOO MO PARA SA'YOOOO! HSHSHSHHSSH! PERO THIS TIME, SECRET MUNA TALAGAAAA.",
  unlockDateLine: 'DECEMBER 23 · 2:00 PM PHT',
  ctaLocked: 'REVEAL SURPRISE',
  lockedReason: 'MABUBUKSAN BUKAS, EXACTLY 2:00 PM PHT.',
  readyKicker: 'READY NA POO, ASAWAAAA!',
  ctaReady: 'REVEAL SURPRISE',
  requestingLabel: 'OPENING THE VAULT…',
  teaserNote:
    'PATI TULOY AKO NAGING SPOILER KANINA! BUT SECRET PA RIN KUNG ANO YUNG NASA LOOB.',
  verifyingTitle: 'WAIT LANG POO, VERIFYING THE REVEAL TIME…',
  offlineMessage: 'CONNECT ULIT POO PARA MABUKSAN NATIN ANG SURPRISE.',
  recheckLabel: 'Check again',
});

export const CHAPTER_LINKS = Object.freeze([
  { to: '/doomsday-clock/', label: 'Doomsday Clock', note: 'Dual countdown' },
  { to: '/ukay-ukay/', label: 'Ang Ukay-Ukay ni Chico', note: 'Outfit ideas' },
  { to: '/naka-reserve-sayo/', label: "Naka-Reserve Sa'yo", note: 'Seats & letter' },
  { to: '/doomsday-date/', label: 'Movie Date', note: 'Screening details' },
]);

export function computeRemaining(unlockAtMs, nowMs) {
  const safeTarget = Number.isFinite(unlockAtMs) ? unlockAtMs : UNLOCK_MS;
  const safeNow = Number.isFinite(nowMs) ? nowMs : safeTarget;
  const totalSeconds = Math.max(0, Math.ceil((safeTarget - safeNow) / 1000));
  const windowTotal = Math.max(1, safeTarget - INVITATION_MS);
  const elapsed = Math.min(windowTotal, Math.max(0, safeNow - INVITATION_MS));
  return {
    totalSeconds,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
    progressRatio: elapsed / windowTotal,
  };
}

export function pad2(value) {
  return String(Math.max(0, Number.isFinite(value) ? Math.floor(value) : 0)).padStart(2, '0');
}
