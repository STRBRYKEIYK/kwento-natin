import { mediaUrl } from '../../media.js';

export const TARGET_TIMESTAMP_ISO = '2027-01-01T00:00:00+08:00';
export const TARGET_TIMESTAMP_MS = Date.parse(TARGET_TIMESTAMP_ISO);

export const EXPERIENCE_CONFIG = Object.freeze({
  title: 'My Last 11:11, My First 12:00',
  subtitle: 'From 2026 to 2027, With You.',
  browserTitle: 'My Last 11:11, My First 12:00 — From 2026 to 2027, With You.',
  slug: '/new-year-2027/',
  recipient: 'CHICAAAA',
  author: 'CHICOOOO',
  timezoneLabel: 'Philippine Standard Time · UTC+08:00',
  targetIso: TARGET_TIMESTAMP_ISO,
  targetMs: TARGET_TIMESTAMP_MS,
  themeColor: '#060B19',
  storageKeys: Object.freeze({
    midnightSeen: 'kwento:new-year-2027:midnight-seen:v1',
    introSeen: 'kwento:new-year-2027:intro-seen:v1',
    audio: 'kwento:new-year-2027:audio:v1',
    lettersRead: 'kwento:new-year-2027:letters-read:v1',
    memoriesVisited: 'kwento:new-year-2027:memories-visited:v1',
  }),
});

export const DEV_PREVIEW_PRESETS = Object.freeze([
  Object.freeze({ id: 'live', label: 'Live', iso: null }),
  Object.freeze({ id: '1111', label: '11:11 PM', iso: '2026-12-31T23:11:00+08:00' }),
  Object.freeze({ id: '1155', label: '11:55 PM', iso: '2026-12-31T23:55:00+08:00' }),
  Object.freeze({ id: '1159', label: '11:59 PM', iso: '2026-12-31T23:59:00+08:00' }),
  Object.freeze({ id: '115950', label: '11:59:50', iso: '2026-12-31T23:59:50+08:00' }),
  Object.freeze({ id: '115959', label: '11:59:59', iso: '2026-12-31T23:59:59+08:00' }),
  Object.freeze({ id: 'midnight', label: '12:00 AM', iso: '2027-01-01T00:00:00+08:00' }),
  Object.freeze({ id: 'post', label: 'Jan 1 After', iso: '2027-01-01T00:15:00+08:00' }),
]);

/**
 * Resolves verified project assets safely in both Vite dev (where publicDir is false
 * and non-migrated /scenes or /models live under /public) and production builds
 * (where Firebase Storage URLs and root-level /scenes & /models are served).
 */
export function resolveAsset(path) {
  if (!path) return path;
  const resolved = mediaUrl(path);
  if (resolved !== path) return resolved;
  if (import.meta.env.DEV && /^\/(?:scenes|models|menu\/img\/new-year-2027\.svg)/.test(path)) {
    return `/public${path}`;
  }
  return path;
}

export const ASSETS = Object.freeze({
  binondo: resolveAsset('/menu/img/binondo.jpg'),
  sMaisonA0: resolveAsset('/assets/img/a0.jpg'),
  sMaisonA3: resolveAsset('/assets/img/a3.jpg'),
  lettersPinned: resolveAsset('/assets/letters/letters_pinned.jpg'),
  tulipsBirthday: resolveAsset('/assets/img/b2.jpg'),
  crochetBouquet: resolveAsset('/assets/gantsilyo/bouquet-today.jpg'),
  chicoobaraPhoto: resolveAsset('/assets/sidebyside/chica-chicobara.jpg'),
  chicaaabaraaaPhoto: resolveAsset('/assets/sidebyside/chicabara-flowers.jpg'),
  togetherOnCall: resolveAsset('/assets/sidebyside/together-on-call.jpg'),
  avocadoriaFirst: resolveAsset('/assets/avocadoria/first-delivery.jpg'),
  avocadoriaTin: resolveAsset('/assets/avocadoria/third-delivery-tin.jpg'),
  avocadoriaSlice: resolveAsset('/assets/avocadoria/third-delivery-slice.jpg'),
  photoboothStrip: resolveAsset('/assets/photobooth/after-strip.jpg'),
  photoboothBefore10: resolveAsset('/assets/photobooth/before-photo_10.jpg'),
  binondoNov17: resolveAsset('/assets/photos/BINONDO DATE NOV 17/photo_425@18-11-2026_00-34-28.jpg'),
  dec3Malate: resolveAsset('/assets/fourth-monthsary/dec3-02.jpg'),
  braceletsWood: resolveAsset('/scenes/bound-together/both-wood-editorial.webp'),
  braceletMatthewCutout: resolveAsset('/scenes/bound-together/matthew-cutout.webp'),
  braceletPhilippiansCutout: resolveAsset('/scenes/bound-together/philippians-cutout.webp'),
  braceletsOriginal1: resolveAsset('/scenes/bound-together/original-photo-1.webp'),
  sharingMusubi: resolveAsset('/assets/lutong-pagmamahal/sharing-musubi.jpg'),
  ilocosRoadtrip: resolveAsset('/scenes/little-things/ilocos-roadtrip.webp'),
  farmhouseVeranda: resolveAsset('/scenes/little-things/farmhouse-veranda.webp'),
  futurePrayerLamp: resolveAsset('/scenes/bound-together/future-prayer-lamp.webp'),
  futureHomeMorning: resolveAsset('/scenes/bound-together/future-home-morning.webp'),
});

export const MODELS = Object.freeze({
  capybara: '/models/tahanan/capybara.glb',
  avocadoria: '/models/tahanan/avocadoria.glb',
  matthewBracelet: '/models/matthew-19-26.glb',
  philippiansBracelet: '/models/philippians-4-13.glb',
});

export const BRACELET_CONFIG = Object.freeze({
  matthew: Object.freeze({
    id: 'matthew',
    owner: 'CHICOOOO',
    label: "CHICOOOO's Bracelet",
    modelUrl: MODELS.matthewBracelet,
    reference: 'Matthew 19:26',
    verse: 'And looking at them, Jesus said to them, “With people this is impossible, but with God all things are possible.”',
    frontAsset: Object.freeze({
      src: ASSETS.braceletMatthewCutout,
      width: 760,
      height: 424,
      alt: 'CHICOOOO bracelet engraved with a cross and Matthew 19:26',
    }),
  }),
  philippians: Object.freeze({
    id: 'philippians',
    owner: 'CHICAAAA',
    label: "CHICAAAA's Bracelet",
    modelUrl: MODELS.philippiansBracelet,
    reference: 'Philippians 4:13',
    verse: 'I can do all things through Him who strengthens me.',
    frontAsset: Object.freeze({
      src: ASSETS.braceletPhilippiansCutout,
      width: 760,
      height: 426,
      alt: 'CHICAAAA bracelet engraved with a cross and Philippians 4:13',
    }),
  }),
});
