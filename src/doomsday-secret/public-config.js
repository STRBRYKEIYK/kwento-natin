export const EVENT_ZONE = 'Asia/Manila';
export const INVITATION_AT = '2026-12-22T23:11:00+08:00';
export const DAY_START_AT = '2026-12-23T11:00:00+08:00';
export const GIFT_UNLOCK_AT = '2026-12-23T14:00:00+08:00';
export const MOVIE_SHOWTIME = '2026-12-23T14:45:00+08:00';

export const INVITATION_MS = Date.parse(INVITATION_AT);
export const DAY_START_MS = Date.parse(DAY_START_AT);
export const UNLOCK_MS = Date.parse(GIFT_UNLOCK_AT);
export const SHOWTIME_MS = Date.parse(MOVIE_SHOWTIME);

export const API_STATUS_URL = '/date/api/doomsday-secret/status';
export const API_REVEAL_URL = '/date/api/doomsday-secret/reveal';

export const SEEN_STORAGE_KEY = 'chica.doomsday-secret.seen';
export const PREDICTION_STORAGE_KEY = 'chica.doomsday-secret.guess';

const ASSET_BASE = '/scenes/doomsday-clock/';
export const SAFE_ART = Object.freeze({
  classicHall: `${ASSET_BASE}classic-doom-concept-poster.webp`,
  imperialHall: `${ASSET_BASE}god-emperor-doom-concept-poster.webp`,
  classicMetal: `${ASSET_BASE}classic-metal-surface.webp`,
  imperialMetal: `${ASSET_BASE}imperial-metal-surface.webp`,
  classicPortal: `${ASSET_BASE}doomsday-clock-mobile.webp`,
  imperialPortal: `${ASSET_BASE}god-emperor-clock-mobile.webp`,
  convergence: `${ASSET_BASE}midnight-convergence.webp`,
  convergenceMobile: `${ASSET_BASE}midnight-convergence-mobile.webp`,
});

export const LOCKED_COPY = Object.freeze({
  eyebrow: 'AVENGERS: DOOMSDAY · 11:11 PM · DECEMBER 22, 2026',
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
  recheckLabel: 'CHECK AGAIN',
});

export const DOSSIER_FILES = Object.freeze([
  {
    id: 'color',
    code: 'FILE 01',
    date: 'DEC 19',
    title: 'THE COLOR SHE CHOSE',
    tag: 'VERIFIED CLUE',
    body: 'IKAW MISMO ANG NAG-SUGGEST NG DOOMSDAY GREEN PARA SA MOVIE DATE NATIN DAHIL ALAM MONG FAVORITE COLOR KO YUN. MAY CLUE NA SA KULAY NG SECRET… PERO HANGGANG DOON MUNA! HSHSHSHHSSH!',
    note: 'COLOR THEME: EMERALD · DEEP FOREST · CHAMPAGNE GOLD',
  },
  {
    id: 'spoilers',
    code: 'FILE 02',
    date: 'DEC 22',
    title: 'TWO SPOILERS, ONE DATE',
    tag: 'CLASSIFIED LOG',
    body: 'KANINA PINAKITA MO YUNG WHITE GIFT BOX NA MAY GOLDEN RIBBON NA SAKTONG DUMATING PARA BUKAS — TAPOS NAGPA-SILIP DIN AKO NG BAG! PAREHO TAYONG HINDI MAPIGILAN ANG EXCITEMENT. PERO THIS TIME, SERYOSO NA: SECRET MUNA ANG LAMAN HANGGANG 2:00 PM!',
    note: 'STATUS: TWO SURPRISES WAITING FOR TOMORROW',
  },
  {
    id: 'rules',
    code: 'FILE 03',
    date: 'DEC 23 · 2:00 PM',
    title: 'RULES OF THE VAULT',
    tag: 'PROTOCOL',
    body: '1. WALANG SPOILER BAGO MAG-2:00 PM PHT. 2. WALANG PILITAN O PRESSURE — ANG PINAKAMAHALAGA AY KOMPORTABLE AT MASAYA KA BUKAS. 3. BUKSAN NATIN SA 2:00 PM, 45 MINUTES BAGO ANG SCREENING!',
    note: 'SERVER-ENFORCED UNLOCK · ASIA/MANILA (UTC+8)',
  },
]);

export const GUESS_PROMPTS = Object.freeze([
  'SOMETHING DOOMSDAY GREEN 💚',
  'SOMETHING MATCHING PARA SA ATING DALAWA',
  'ISANG MUNTING KEEPSAKE PARA SA DATE BUKAS',
]);

export const WAITING_LETTER = Object.freeze({
  eyebrow: 'NIGHT-BEFORE DISPATCH · 11:11 PM',
  title: 'HABANG NAGHIHINTAY SA 2:00 PM',
  paragraphs: [
    'ASAWAAAA KOOOO, NATUTUWA TALAGA AKO HABANG GINAGAWA KO ITONG MUNTING VAULT PARA SA’YO. ISANG SIMPLENG PARAAN LANG PARA I-CELEBRATE YUNG EXCITEMENT NATIN PARA BUKAS — AT SYEMPRE, PARA SUBUKAN KONG HUWAG MAG-SPOIL KAHIT MINSAN! HSHSHSHHSSH!',
    'MATULOG KA NANG MAHIMBING NGAYONG GABI, MAHAL KOOOO. BUKAS AT EXACTLY 2:00 PM PHT, BALIKAN NATIN ITO — PINDUTIN MO YUNG GOLD CLASP, AT MAKIKITA MO NA YUNG INIHANDA NG CHICOOOO MO PARA SA NAPAKAGANDA NIYANG ASAWAAAA.',
    'EXCITED NA AKONG MAKASAMA KA ULIT BUKAS, MAHAL NA MAHAL KITA! 💚❤️',
  ],
});

export const CHAPTER_LINKS = Object.freeze([
  { to: '/doomsday-clock/', label: 'DOOMSDAY CLOCK', note: 'DUAL COUNTDOWN' },
  { to: '/ukay-ukay/', label: 'ANG UKAY-UKAY NI CHICO', note: 'OUTFIT IDEAS' },
  { to: '/naka-reserve-sayo/', label: "NAKA-RESERVE SA'YO", note: 'SEATS & LETTER' },
  { to: '/doomsday-date/', label: 'MOVIE DATE', note: 'SCREENING DETAILS' },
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

export function formatShortCountdown(targetMs, nowMs, doneLabel) {
  const rem = computeRemaining(targetMs, nowMs);
  if (rem.totalSeconds === 0) return doneLabel;
  if (rem.days > 0) return `${rem.days}d ${pad2(rem.hours)}:${pad2(rem.minutes)}:${pad2(rem.seconds)}`;
  return `${pad2(rem.hours)}:${pad2(rem.minutes)}:${pad2(rem.seconds)}`;
}
