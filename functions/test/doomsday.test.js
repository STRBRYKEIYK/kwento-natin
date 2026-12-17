import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createDoomsdayApi,
  DOOMSDAY_CALENDAR_ID,
  normalizeShowtime,
  SM_CINEMA_URL,
} from '../src/doomsday.js';

function createFixture({ initialBooking = null, initialDates = [], notifyImpl } = {}) {
  let booking = structuredClone(initialBooking);
  let dates = structuredClone(initialDates);
  const notifications = [];
  let clock = Date.parse('2026-12-17T15:11:00Z');

  const doomsdayStore = {
    readBooking: async () => structuredClone(booking),
    writeBooking: async (record) => {
      booking = structuredClone(record);
      return structuredClone(record);
    },
  };

  const dateStore = {
    readDates: async () => structuredClone(dates),
    updateDates: async (transform) => {
      dates = transform(structuredClone(dates));
      return structuredClone(dates);
    },
  };

  const api = createDoomsdayApi({
    doomsdayStore,
    dateStore,
    now: () => clock,
    notifyDate: notifyImpl || (async (message) => {
      notifications.push(message);
      return { ok: true, sent: { telegram: true } };
    }),
    reportError: () => {},
  });

  async function request(method = 'GET', body, rawBody) {
    const res = {
      statusCode: 200,
      headers: {},
      body: null,
      setHeader(k, v) { this.headers[k] = v; },
      status(code) { this.statusCode = code; return this; },
      json(payload) { this.body = payload; return this; },
      end() { return this; },
    };
    await api({ method, body, rawBody }, res);
    return res;
  }

  return {
    request,
    setClock(ms) { clock = ms; },
    getBooking: () => booking,
    getDates: () => dates,
    notifications,
  };
}

test('normalizeShowtime accepts 12-hour times and rejects invalid values', () => {
  assert.equal(normalizeShowtime('06:30 pm'), '6:30 PM');
  assert.equal(normalizeShowtime('12:05AM'), '12:05 AM');
  assert.equal(normalizeShowtime('13:00 PM'), '');
  assert.equal(normalizeShowtime('later'), '');
});

test('GET returns null initially and returns saved booking once locked in', async () => {
  const f = createFixture();
  const empty = await f.request('GET');
  assert.equal(empty.statusCode, 200);
  assert.equal(empty.headers['Cache-Control'], 'no-store');
  assert.deepEqual(empty.body, { ok: true, booking: null });

  const saved = { movie: 'Avengers: Doomsday', branchName: 'S Maison at Conrad Manila', date: '2026-12-20', time: '6:30 PM', seats: 'E-8 & E-7' };
  const f2 = createFixture({ initialBooking: saved });
  const existing = await f2.request('GET');
  assert.equal(existing.statusCode, 200);
  assert.deepEqual(existing.body, { ok: true, booking: saved });
});

test('POST rejects invalid payloads and unsupported HTTP methods', async () => {
  const f = createFixture();
  const badMethod = await f.request('DELETE');
  assert.equal(badMethod.statusCode, 405);
  assert.equal(badMethod.headers.Allow, 'GET, POST');

  const tooBig = await f.request('POST', {}, { length: 250_000 });
  assert.equal(tooBig.statusCode, 413);

  const missingBranch = await f.request('POST', { date: '2026-12-20', time: '6:30 PM', seats: 'E-8 & E-7' });
  assert.equal(missingBranch.statusCode, 400);

  const badDate = await f.request('POST', { branchName: 'SM City Marikina', date: '2026-02-30', time: '6:30 PM', seats: 'E-8 & E-7' });
  assert.equal(badDate.statusCode, 400);

  const badTime = await f.request('POST', { branchName: 'SM City Marikina', date: '2026-12-20', time: '18:30', seats: 'E-8 & E-7' });
  assert.equal(badTime.statusCode, 400);

  const missingSeats = await f.request('POST', { branchName: 'SM City Marikina', date: '2026-12-20', time: '6:30 PM', seats: '   ' });
  assert.equal(missingSeats.statusCode, 400);
});

test('POST rejects unavailable dates Dec 24-27, 2026 while allowing Dec 23 and Dec 28', async () => {
  const f = createFixture();
  for (const blockedDate of ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']) {
    const res = await f.request('POST', {
      branchId: 'sm-marikina',
      branchName: 'SM City Marikina',
      date: blockedDate,
      time: '6:30 PM',
      seats: 'E-8 & E-7',
    });
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.ok, false);
    assert.equal(res.body.why, 'date_unavailable');
  }

  for (const openDate of ['2026-12-23', '2026-12-28']) {
    const res = await f.request('POST', {
      branchId: 'sm-marikina',
      branchName: 'SM City Marikina',
      date: openDate,
      time: '6:30 PM',
      seats: 'E-8 & E-7',
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.ok, true);
  }
});

test('POST saves booking, syncs to Shared Date Calendar, and notifies Keith', async () => {
  const f = createFixture();
  const res = await f.request('POST', {
    branchId: 's-maison',
    branchName: 'S Maison at Conrad Manila',
    area: 'Seaside Blvd, Pasay',
    address: 'Seaside Blvd, Mall of Asia Complex, Pasay, Metro Manila',
    lat: 14.5326,
    lng: 120.9793,
    format: "Director's Club",
    cinemaScreen: "Director's Club 1",
    date: '2026-12-20',
    time: '06:30 pm',
    seats: 'E-8 & E-7',
    seatZone: 'back',
    note: 'Popcorn at iced coffee after!',
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.calendarPlanId, DOOMSDAY_CALENDAR_ID);
  assert.equal(res.body.calendarSynced, true);
  assert.equal(res.body.notified, true);
  assert.equal(res.body.updated, false);
  assert.equal(res.body.booking.time, '6:30 PM');
  assert.equal(res.body.booking.revision, 1);

  const dates = f.getDates();
  assert.equal(dates.length, 1);
  assert.equal(dates[0].id, DOOMSDAY_CALENDAR_ID);
  assert.equal(dates[0].status, 'confirmed');
  assert.equal(dates[0].date, '2026-12-20');
  assert.equal(dates[0].time, '6:30 PM');
  assert.equal(dates[0].vibe, 'Avengers: Doomsday');
  assert.match(dates[0].place, /S Maison/);
  assert.match(dates[0].note, /E-8 & E-7/);

  assert.equal(f.notifications.length, 1);
  const n = f.notifications[0];
  assert.equal(n.to, 'keith');
  assert.match(n.title, /locked in/i);
  assert.match(n.text, /S Maison at Conrad Manila/);
  assert.match(n.text, /6:30 PM/);
  assert.match(n.text, /E-8 & E-7/);
  assert.ok(n.text.includes(SM_CINEMA_URL));
  assert.match(n.calendarUrl, /^https:\/\/calendar\.google\.com\//);
});

test('second POST updates booking revision and folds into the same calendar plan without duplicating', async () => {
  const f = createFixture();
  await f.request('POST', {
    branchId: 's-maison',
    branchName: 'S Maison at Conrad Manila',
    area: 'Seaside Blvd, Pasay',
    format: "Director's Club",
    date: '2026-12-20',
    time: '6:30 PM',
    seats: 'E-8 & E-7',
  });

  f.setClock(Date.parse('2026-12-17T16:00:00Z'));
  const updated = await f.request('POST', {
    branchId: 'sm-marikina',
    branchName: 'SM City Marikina',
    area: 'Marcos Hwy, Marikina',
    format: 'Standard 2D',
    date: '2026-12-21',
    time: '3:00 PM',
    seats: 'J-10 & J-11',
  });

  assert.equal(updated.statusCode, 200);
  assert.equal(updated.body.updated, true);
  assert.equal(updated.body.booking.revision, 2);
  assert.equal(f.getDates().length, 1);
  assert.equal(f.getDates()[0].date, '2026-12-21');
  assert.equal(f.getDates()[0].time, '3:00 PM');
  assert.match(f.getDates()[0].place, /SM City Marikina/);
  assert.match(f.notifications[1].title, /updated/i);
});

test('notification failure never blocks saving the booking or syncing the calendar', async () => {
  const f = createFixture({
    notifyImpl: async () => {
      throw new Error('Telegram timeout');
    },
  });

  const res = await f.request('POST', {
    branchId: 'sm-masinag',
    branchName: 'SM City Masinag',
    area: 'Antipolo, Rizal',
    format: 'Standard 2D',
    date: '2026-12-19',
    time: '4:30 PM',
    seats: 'H-5 & H-6',
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.calendarSynced, true);
  assert.equal(res.body.notified, false);
  assert.equal(f.getDates().length, 1);
});
