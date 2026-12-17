import { clean, validDate, validCoord, cleanMapUrl, sanitizePlan } from './validation.js';
import { upsert } from './shared/dates-core.js';
import { googleCalendarUrl } from './shared/calendar.js';

export const DOOMSDAY_PATH = '/date/api/doomsday';
export const DOOMSDAY_CALENDAR_ID = 'avengers-doomsday-2026';
export const SM_CINEMA_URL = 'https://www.smcinema.com/';
export const UNAVAILABLE_DOOMSDAY_DATES = new Set([
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
  '2026-12-27',
]);

export function isUnavailableDoomsdayDate(iso) {
  return UNAVAILABLE_DOOMSDAY_DATES.has(String(iso || '').trim());
}

const BRANCH_ID = /^[a-z0-9-]{2,48}$/;
const SEAT_ZONES = new Set(['back', 'middle', 'front', 'aisle', 'any']);
const SHOWTIME_RE = /^(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)$/i;

export function normalizeShowtime(raw) {
  const match = SHOWTIME_RE.exec(String(raw || '').trim());
  if (!match) return '';
  return `${Number(match[1])}:${match[2]} ${match[3].toUpperCase()}`;
}

export function sanitizeDoomsdayBooking(body, existing = null, now = Date.now()) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

  const branchName = clean(body.branchName, 120);
  const date = clean(body.date, 10);
  const time = normalizeShowtime(body.time);
  const seats = clean(body.seats, 80);

  if (branchName.length < 2 || !validDate(date) || isUnavailableDoomsdayDate(date) || !time || !seats) {
    return null;
  }

  const branchId = typeof body.branchId === 'string' && BRANCH_ID.test(body.branchId) ? body.branchId : 'custom';
  const area = clean(body.area, 80);
  const address = clean(body.address, 220);
  const lat = validCoord(body.lat, -90, 90);
  const lng = validCoord(body.lng, -180, 180);
  const mapUrl = cleanMapUrl(body.mapUrl);
  const format = clean(body.format, 60) || "Director's Club";
  const cinemaScreen = clean(body.cinemaScreen, 60);
  const seatZone = SEAT_ZONES.has(body.seatZone) ? body.seatZone : 'back';
  const note = clean(body.note, 220);

  return {
    movie: 'Avengers: Doomsday',
    calendarPlanId: DOOMSDAY_CALENDAR_ID,
    branchId,
    branchName,
    area,
    ...(address ? { address } : {}),
    ...(lat !== null && lng !== null ? { lat, lng } : {}),
    ...(mapUrl ? { mapUrl } : {}),
    format,
    ...(cinemaScreen ? { cinemaScreen } : {}),
    date,
    time,
    seats,
    seatZone,
    ...(note ? { note } : {}),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    revision: (Number(existing?.revision) || 0) + 1,
  };
}

function formatCinemaPlace(branchName) {
  const lower = branchName.toLowerCase();
  if (lower.includes('sm') || lower.includes('s maison') || lower.includes('podium')) {
    return clean(`${branchName} · SM Cinema`, 140);
  }
  return clean(`SM Cinema · ${branchName}`, 140);
}

export function buildDoomsdayCalendarPlan(booking, now = Date.now()) {
  const noteParts = [
    `Avengers: Doomsday (${booking.format})`,
    booking.cinemaScreen ? booking.cinemaScreen : '',
    `Seats: ${booking.seats}`,
    booking.note ? `Note: ${booking.note}` : '',
  ].filter(Boolean);

  return sanitizePlan(
    {
      id: DOOMSDAY_CALENDAR_ID,
      date: booking.date,
      time: booking.time,
      place: formatCinemaPlace(booking.branchName),
      area: booking.area,
      vibe: 'Avengers: Doomsday',
      by: 'chica',
      status: 'confirmed',
      sent: true,
      note: noteParts.join(' · '),
      ...(booking.address ? { address: booking.address } : {}),
      ...(booking.mapUrl ? { mapUrl: booking.mapUrl } : {}),
      ...(booking.lat != null && booking.lng != null ? { lat: booking.lat, lng: booking.lng } : {}),
    },
    now
  );
}

function prettyDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function buildDoomsdayNotification(booking, { isUpdate = false, calendarUrl = '' } = {}) {
  const branchLine = booking.area ? `${booking.branchName} (${booking.area})` : booking.branchName;
  const title = isUpdate
    ? 'Chica updated our Avengers: Doomsday date!'
    : 'Chica locked in Avengers: Doomsday!';
  const subject = `Avengers: Doomsday — ${booking.branchName} (${booking.date} ${booking.time})`;

  const lines = [
    isUpdate ? 'CHICA UPDATED OUR AVENGERS: DOOMSDAY MOVIE DATE!' : 'CHICA LOCKED IN OUR AVENGERS: DOOMSDAY MOVIE DATE!',
    '',
    `Movie: ${booking.movie}`,
    `Location: ${branchLine}`,
    `Format: ${booking.format}`,
    ...(booking.cinemaScreen ? [`Cinema / Screen: ${booking.cinemaScreen}`] : []),
    `Date: ${prettyDate(booking.date)} (${booking.date})`,
    `Time: ${booking.time}`,
    `Seats: ${booking.seats}`,
    ...(booking.note ? [`Her note: ${booking.note}`] : []),
    '',
    `Book now on SM Cinema: ${SM_CINEMA_URL}`,
    'View on our Date Calendar: https://chica.keicodes.dev/date/?open=dates&id=' + DOOMSDAY_CALENDAR_ID,
  ];

  const chicaLines = [
    isUpdate ? 'NA-UPDATE ANG MOVIE DATE NATIN, ASAWAAAA KO! 🎟️❤️' : 'MOVIE DATE NATIN, ASAWAAAA KO! 🎟️❤️',
    '',
    'MOVIE: AVENGERS: DOOMSDAY',
    `LUGAR: ${branchLine.toUpperCase()}`,
    `FORMAT: ${booking.format.toUpperCase()}`,
    ...(booking.cinemaScreen ? [`SINEHAN: ${booking.cinemaScreen.toUpperCase()}`] : []),
    `ARAW: ${prettyDate(booking.date).toUpperCase()}`,
    `ORAS: ${booking.time.toUpperCase()}`,
    `UPUAN: ${booking.seats.toUpperCase()}`,
    ...(booking.note ? [`NOTE MO: ${booking.note.toUpperCase()}`] : []),
    '',
    'I-BOOK KO NA ITO PARA SA ATIN, MI CHICA! - CHICO ❤️',
  ];

  return {
    title,
    subject,
    text: lines.join('\n'),
    chicaText: chicaLines.join('\n'),
    calendarUrl,
    to: 'keith',
  };
}

export function createDoomsdayApi({
  doomsdayStore,
  dateStore,
  notifyDate,
  now = Date.now,
  reportError = (error) => console.error('Doomsday API failed:', error?.name || error),
}) {
  return async function doomsdayApi(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (!['GET', 'POST'].includes(req.method)) {
      res.setHeader('Allow', 'GET, POST');
      return res.status(405).json({ ok: false });
    }
    if (req.rawBody?.length > 200_000) {
      return res.status(413).json({ ok: false });
    }

    try {
      if (req.method === 'GET') {
        const booking = await doomsdayStore.readBooking();
        return res.status(200).json({ ok: true, booking: booking || null });
      }

      const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
      if (isUnavailableDoomsdayDate(clean(body.date, 10))) {
        return res.status(400).json({ ok: false, why: 'date_unavailable' });
      }
      const existing = await doomsdayStore.readBooking();
      const timestamp = now();
      const booking = sanitizeDoomsdayBooking(body, existing, timestamp);
      if (!booking) {
        return res.status(400).json({ ok: false, why: 'invalid_booking' });
      }

      const calendarPlan = buildDoomsdayCalendarPlan(booking, timestamp);
      if (!calendarPlan) {
        return res.status(400).json({ ok: false, why: 'invalid_booking' });
      }

      await doomsdayStore.writeBooking(booking);
      await dateStore.updateDates((list) => upsert(list, calendarPlan));

      const isUpdate = Boolean(existing);
      const calendarUrl = googleCalendarUrl({ ...calendarPlan, catTitle: calendarPlan.vibe }) || '';
      const message = buildDoomsdayNotification(booking, { isUpdate, calendarUrl });

      let notified = false;
      if (typeof notifyDate === 'function') {
        try {
          const result = await notifyDate(message);
          notified = Boolean(result?.ok);
        } catch (notifyErr) {
          reportError(notifyErr);
        }
      }

      return res.status(200).json({
        ok: true,
        booking,
        calendarPlanId: DOOMSDAY_CALENDAR_ID,
        calendarSynced: true,
        notified,
        updated: isUpdate,
      });
    } catch (error) {
      reportError(error);
      return res.status(500).json({ ok: false });
    }
  };
}
