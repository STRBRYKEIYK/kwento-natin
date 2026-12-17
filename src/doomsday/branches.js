import { manilaToday } from '../../functions/src/shared/calendar-state.js';

export const SM_CINEMA_URL = 'https://www.smcinema.com/';
export const DOOMSDAY_API_PATH = '/date/api/doomsday';
export const DOOMSDAY_CALENDAR_ID = 'avengers-doomsday-2026';

export const DOOMSDAY_MEDIA = {
  officialPoster: '/scenes/doomsday-official-poster.jpg',
  backdrop: '/scenes/doomsday-backdrop.jpg',
  marquee: '/scenes/doomsday-marquee.jpg',
};

export const MOVIE_META = {
  title: 'Avengers: Doomsday',
  subtitle: 'Ikaw ang pipili ng petsa, oras, lugar, at upuan natin.',
  edition: '12:12 PM · DECEMBER 17, 2026',
  documentTitle: '12:12 PM · AVENGERS: DOOMSDAY — MOVIE DATE NATIN',
  themeColor: '#0a110d',
  premiereNote: 'Showing in SM Cinemas starting December 16, 2026',
};

export const CINEMA_FORMATS = [
  { id: "Director's Club", label: "Director's Club", note: 'Paborito natin mula S Maison!' },
  { id: 'Standard 2D', label: 'Standard 2D', note: 'Classic & cozy' },
  { id: 'IMAX', label: 'IMAX', note: 'Malaking screen, todo immersion' },
  { id: '3D', label: '3D', note: 'May 3D glasses tayo!' },
  { id: 'ScreenX', label: 'ScreenX', note: '270° panoramic screen' },
  { id: 'Infinity Vision', label: 'Infinity Vision', note: 'SM Cinema flagship laser' },
  { id: 'Kahit alin basta magkatabi', label: 'Kahit alin', note: 'Basta magkatabi tayo' },
];

export const SHOWTIME_PRESETS = [
  '11:00 AM',
  '12:30 PM',
  '1:30 PM',
  '3:00 PM',
  '4:30 PM',
  '6:00 PM',
  '7:30 PM',
  '9:00 PM',
];

export const SEAT_ZONES = [
  { id: 'back', label: 'Likod / Dulo', hint: 'Gaya ng E-8 & E-7 natin — hindi masakit sa leeg!' },
  { id: 'middle', label: 'Gitna ng Sinehan', hint: 'Center view, sakto sa screen' },
  { id: 'aisle', label: 'Malapit sa Aisle', hint: 'Madaling lumabas pag kailangan ng CR o snacks' },
  { id: 'front', label: 'Bandang Harap', hint: 'Immersive / malapit sa screen' },
  { id: 'any', label: 'Kahit Saan Basta Magkatabi', hint: 'Basta hawak ko kamay mo ❤️' },
];

export const SEAT_PRESETS = [
  { label: 'Gaya ng una: Likod / Dulo (ex. E-8 & E-7)', value: 'Likod / Dulo (2 magkatabi — Gaya ng E-8 & E-7)', zone: 'back' },
  { label: 'Gitna · 2 magkatabi', value: 'Gitna (2 magkatabi)', zone: 'middle' },
  { label: 'Ikaw na bahala sa upuan, basta magkatabi', value: 'Ikaw na bahala sa upuan, basta magkatabi ❤️', zone: 'any' },
];

export const SM_BRANCHES = [
  {
    id: 'sm-marikina',
    name: 'SM City Marikina',
    group: 'rizal',
    area: 'Marcos Hwy, Calumpang, Marikina',
    address: 'Marcos Hwy, Calumpang, Marikina, Metro Manila',
    lat: 14.6263,
    lng: 121.0846,
    badge: 'Malapit sa atin · Director’s Club',
    formatsHint: "Standard 2D · Director's Club",
  },
  {
    id: 'sm-masinag',
    name: 'SM City Masinag',
    group: 'rizal',
    area: 'Marcos Hwy, Mayamot, Antipolo',
    address: 'Marcos Hwy, Mayamot, Antipolo, Rizal',
    lat: 14.6251,
    lng: 121.1214,
    badge: 'Malapit sa Rizal',
    formatsHint: 'Standard 2D',
  },
  {
    id: 'sm-east-ortigas',
    name: 'SM City East Ortigas',
    group: 'rizal',
    area: 'Ortigas Ave Ext, Pasig',
    address: 'Ortigas Ave Ext, Brgy. Sta. Lucia, Pasig, Metro Manila',
    lat: 14.5877,
    lng: 121.1066,
    badge: 'East Metro · Director’s Club',
    formatsHint: "Standard 2D · Director's Club",
  },
  {
    id: 'sm-taytay',
    name: 'SM City Taytay',
    group: 'rizal',
    area: 'Manila East Rd, Taytay, Rizal',
    address: 'Manila East Rd, Brgy. Dolores, Taytay, Rizal',
    lat: 14.5586,
    lng: 121.1361,
    badge: 'Malapit sa Rizal',
    formatsHint: 'Standard 2D',
  },
  {
    id: 'sm-san-mateo',
    name: 'SM City San Mateo',
    group: 'rizal',
    area: 'Gen. Luna Ave, San Mateo, Rizal',
    address: 'Gen. Luna Ave, Brgy. Ampid 1, San Mateo, Rizal',
    lat: 14.6777,
    lng: 121.1116,
    badge: 'Malapit sa Rizal',
    formatsHint: 'Standard 2D',
  },
  {
    id: 'sm-angono',
    name: 'SM Center Angono',
    group: 'rizal',
    area: 'Manila East Rd, Angono, Rizal',
    address: 'Manila East Rd, Brgy. San Isidro, Angono, Rizal',
    lat: 14.5313,
    lng: 121.1552,
    badge: 'Malapit sa Rizal',
    formatsHint: 'Standard 2D',
  },
  {
    id: 's-maison',
    name: 'S Maison at Conrad Manila',
    group: 'metro',
    area: 'Seaside Blvd, Pasay',
    address: 'S Maison, Conrad Manila, Seaside Blvd, Pasay, Metro Manila',
    lat: 14.5326,
    lng: 120.9793,
    badge: "Unang movie date natin · Director's Club!",
    formatsHint: "Director's Club",
  },
  {
    id: 'sm-moa',
    name: 'SM Mall of Asia (MOA)',
    group: 'metro',
    area: 'Seaside Blvd, Pasay',
    address: 'Seaside Blvd, Mall of Asia Complex, Pasay, Metro Manila',
    lat: 14.5351,
    lng: 120.9822,
    badge: "IMAX · Director's Club · ScreenX",
    formatsHint: "Standard 2D · IMAX · Director's Club · ScreenX",
  },
  {
    id: 'sm-megamall',
    name: 'SM Megamall',
    group: 'metro',
    area: 'Ortigas, Mandaluyong',
    address: 'EDSA cor. Julia Vargas Ave, Ortigas Center, Mandaluyong, Metro Manila',
    lat: 14.5845,
    lng: 121.0567,
    badge: "IMAX · Director's Club",
    formatsHint: "Standard 2D · IMAX · Director's Club",
  },
  {
    id: 'sm-north-edsa',
    name: 'SM City North EDSA',
    group: 'metro',
    area: 'Quezon City',
    address: 'North Ave cor. EDSA, Quezon City, Metro Manila',
    lat: 14.6565,
    lng: 121.0305,
    badge: "IMAX · Director's Club",
    formatsHint: "Standard 2D · IMAX · Director's Club",
  },
  {
    id: 'sm-aura',
    name: 'SM Aura Premier',
    group: 'metro',
    area: 'BGC, Taguig',
    address: '26th St cor. McKinley Pkwy, BGC, Taguig, Metro Manila',
    lat: 14.5467,
    lng: 121.0545,
    badge: "IMAX · Director's Club",
    formatsHint: "Standard 2D · IMAX · Director's Club",
  },
  {
    id: 'the-podium',
    name: 'The Podium',
    group: 'metro',
    area: 'Ortigas, Mandaluyong',
    address: '12 ADB Ave, Ortigas Center, Mandaluyong, Metro Manila',
    lat: 14.5855,
    lng: 121.0593,
    badge: "Director's Club",
    formatsHint: "Director's Club",
  },
  {
    id: 'sm-sta-mesa',
    name: 'SM City Sta. Mesa',
    group: 'metro',
    area: 'Quezon City',
    address: 'Ramon Magsaysay Blvd cor. Araneta Ave, Quezon City, Metro Manila',
    lat: 14.6042,
    lng: 121.0185,
    formatsHint: 'Standard 2D',
  },
  {
    id: 'sm-fairview',
    name: 'SM City Fairview',
    group: 'metro',
    area: 'Quezon City',
    address: 'Quirino Hwy cor. Regalado Hwy, Quezon City, Metro Manila',
    lat: 14.7341,
    lng: 121.0578,
    formatsHint: "Standard 2D · Director's Club",
  },
  {
    id: 'sm-grand-central',
    name: 'SM City Grand Central',
    group: 'metro',
    area: 'Monumento, Caloocan',
    address: 'Rizal Ave Ext, Grace Park, Caloocan, Metro Manila',
    lat: 14.6573,
    lng: 120.9841,
    formatsHint: "Standard 2D · Director's Club",
  },
  {
    id: 'sm-manila',
    name: 'SM City Manila',
    group: 'metro',
    area: 'Ermita, Manila',
    address: 'Concepcion St cor. Arroceros & San Marcelino Sts, Ermita, Manila',
    lat: 14.59,
    lng: 120.983,
    formatsHint: 'Standard 2D',
  },
  {
    id: 'sm-southmall',
    name: 'SM Southmall',
    group: 'metro',
    area: 'Almanza, Las Piñas',
    address: 'Alabang-Zapote Rd, Almanza Uno, Las Piñas, Metro Manila',
    lat: 14.4331,
    lng: 121.0102,
    formatsHint: "Standard 2D · Director's Club",
  },
];

const SHORT_DAYS = ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatIsoShort(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return iso || 'Pumili ng petsa';
  const d = new Date(`${iso}T00:00:00Z`);
  return `${SHORT_DAYS[d.getUTCDay()]} · ${SHORT_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function formatIsoLong(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return iso || '';
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export const UNAVAILABLE_DATES = new Set([
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
  '2026-12-27',
]);

export function isUnavailableDate(iso) {
  return UNAVAILABLE_DATES.has(String(iso || '').trim());
}

export function upcomingDates(startIso = manilaToday(), count = 14) {
  const base = Date.parse(`${startIso}T00:00:00Z`);
  if (!Number.isFinite(base)) return [];
  const out = [];
  for (let i = 0; i < count; i++) {
    const dt = new Date(base + i * 86_400_000);
    const iso = dt.toISOString().slice(0, 10);
    out.push({
      iso,
      tag: i === 0 ? 'Ngayon' : i === 1 ? 'Bukas' : SHORT_DAYS[dt.getUTCDay()],
      short: `${SHORT_MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`,
      unavailable: isUnavailableDate(iso),
    });
  }
  return out;
}

export function parseTimeParts(timeStr) {
  const m = /^(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)$/i.exec(String(timeStr || '').trim());
  if (!m) return { hour: '6', minute: '30', period: 'PM' };
  return {
    hour: String(Number(m[1])),
    minute: m[2],
    period: m[3].toUpperCase(),
  };
}

export function formatBookingSummary(booking) {
  if (!booking) return '';
  const where = booking.area ? `${booking.branchName} (${booking.area})` : booking.branchName;
  const lines = [
    '12:12 PM · AVENGERS: DOOMSDAY DATE NATIN! 🎟️❤️',
    `Location: ${where}`,
    `Format: ${booking.format || "Director's Club"}`,
    ...(booking.cinemaScreen ? [`Cinema / Screen: ${booking.cinemaScreen}`] : []),
    `Date: ${formatIsoLong(booking.date)}`,
    `Time: ${booking.time}`,
    `Seats: ${booking.seats}`,
    ...(booking.note ? [`Note: ${booking.note}`] : []),
    '',
    'Ready na ako sa tabi mo, Chicooo! ❤️',
  ];
  return lines.join('\n');
}
