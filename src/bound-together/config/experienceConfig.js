/**
 * Centralized configuration for Bound Together by Faith.
 *
 * To adjust the reveal date or time, update `revealTimestampIso` below.
 * Always keep the Philippine Standard Time offset (`+08:00`).
 * Example for December 26, 2026 at 11:11 PM PST:
 *   revealTimestampIso: '2026-12-26T23:11:00+08:00'
 */
export const EXPERIENCE_CONFIG = Object.freeze({
  projectName: 'Bound Together by Faith',
  subtitle: 'Two Bracelets. Two Hearts. One Faithful God.',
  // Stage One uses a neutral, spoiler-free browser title before 11:11 PM PST.
  teaserBrowserTitle: '11:11 · Some Things Are Worth Waiting For',
  browserTitle: 'Bound Together by Faith — Chico & Chica',
  slug: '/bound-together/',
  dedicatedTo: 'Chica',
  from: 'Chico',

  // Single source of truth for the two-stage 12-hour Philippine Standard Time journey.
  teaserStartIso: '2026-12-25T11:11:00+08:00',
  revealTimestampIso: '2026-12-25T23:11:00+08:00',
  revealTimezoneLabel: '11:11 PM · Philippine Standard Time',
  revealDateLabel: 'December 25, 2026',

  // Local persistence key so the unlocked state remains open across page refreshes.
  unlockStorageKey: 'kwento:bound-together:unlocked:v1',

  // Optional authorized audio file. Leave `src: null` to keep the experience silent by default.
  // No music will ever autoplay; when configured, a clearly labeled muted toggle appears.
  audio: Object.freeze({
    src: null,
    label: 'Ambient music',
  }),
});

export const MODELS = Object.freeze({
  matthew: Object.freeze({
    url: '/models/matthew-19-26.glb',
    owner: 'CHICOOOO',
    reference: 'Matthew 19:26',
  }),
  philippians: Object.freeze({
    url: '/models/philippians-4-13.glb',
    owner: 'CHICAAAA',
    reference: 'Philippians 4:13',
  }),
});

export const ASSETS = Object.freeze({
  matthewFront: Object.freeze({
    src: '/scenes/bound-together/matthew-cutout.webp',
    width: 760,
    height: 424,
    alt: 'Black adjustable bracelet with brushed metallic accents and curved dark centerpiece plate engraved with a cross and Matthew 19:26: With God all things are possible.',
  }),
  matthewAngle: Object.freeze({
    src: '/scenes/bound-together/matthew-angle.webp',
    width: 760,
    height: 468,
    alt: 'Three-quarter view of the Matthew 19:26 Scripture bracelet showing the curved black engraved plate, cross symbol, and silver-toned end accents.',
  }),
  philippiansFront: Object.freeze({
    src: '/scenes/bound-together/philippians-cutout.webp',
    width: 760,
    height: 426,
    alt: 'Black adjustable bracelet with brushed metallic accents and curved dark centerpiece plate engraved with a cross and Philippians 4:13: I can do all things through Christ who strengthens me.',
  }),
  philippiansAngle: Object.freeze({
    src: '/scenes/bound-together/philippians-angle.webp',
    width: 760,
    height: 468,
    alt: 'Three-quarter view of the Philippians 4:13 Scripture bracelet showing the curved black engraved plate, cross symbol, and silver-toned end accents.',
  }),
  bothWoodEditorial: Object.freeze({
    src: '/scenes/bound-together/both-wood-editorial.webp',
    width: 800,
    height: 800,
    alt: 'Both matching black Scripture bracelets resting side by side on natural wood slices in warm soft light.',
  }),
  originalPhoto1: Object.freeze({
    src: '/scenes/bound-together/original-photo-1.webp',
    width: 1400,
    height: 1051,
    alt: 'Original photograph sent at 12:02 AM showing both matching black Scripture bracelets still inside their clear protective sleeves.',
  }),
  originalPhoto2: Object.freeze({
    src: '/scenes/bound-together/original-photo-2.webp',
    width: 1400,
    height: 743,
    alt: 'Close-up photograph sent at 12:02 AM showing the engraved Scripture verses in their sleeves alongside the corner of Tita Beth’s handwritten note.',
  }),
  futurePrayerLamp: Object.freeze({
    src: '/scenes/bound-together/future-prayer-lamp.webp',
    width: 1200,
    height: 900,
    alt: 'An open leather-bound Bible resting beside a warm glowing bedside lamp and soft ivory linen at night.',
  }),
  futureHomeMorning: Object.freeze({
    src: '/scenes/bound-together/future-home-morning.webp',
    width: 1200,
    height: 900,
    alt: 'A sunlit wooden dining table with two stoneware coffee mugs, a linen-bound Bible, and sheer ivory curtains catching morning light.',
  }),
  futureHandsDusk: Object.freeze({
    src: '/scenes/bound-together/future-hands-dusk.webp',
    width: 1200,
    height: 900,
    alt: 'Two gently aging hands holding each other warmly against soft golden-hour sunlight at dusk.',
  }),
});
