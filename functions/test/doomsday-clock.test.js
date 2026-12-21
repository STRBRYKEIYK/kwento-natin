import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { CLOCK_PATH, createDoomsdayClockApi } from '../src/doomsday-clock.js';
import { hashJourneyPin } from '../src/journey-pin.js';
import {
  createJourneyApi,
  FRESH_MS,
  JOURNEY_END,
  JOURNEY_PATH,
  journeyDigest,
  LAST_KNOWN_MS,
} from '../src/journey.js';

const ORIGIN = 'https://chica.keicodes.dev';
const makeCode = () => randomBytes(32).toString('base64url');

function makeMemoryStore(config = { enabled: true, privacyVerified: true, version: 'v1' }) {
  const docs = new Map();
  let currentConfig = config;
  return {
    docs,
    setConfig(next) {
      currentConfig = next;
    },
    async readConfig() {
      return currentConfig;
    },
    async transact(ids, action) {
      const writes = new Map();
      const result = await action({
        config: currentConfig,
        get: id => docs.get(id),
        set: (id, value) => writes.set(id, structuredClone(value)),
        delete: id => writes.set(id, null),
      });
      for (const [id, value] of writes) {
        if (value === null) docs.delete(id);
        else docs.set(id, value);
      }
      return result;
    },
  };
}

function makeRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(v) {
      this.statusCode = v;
      return this;
    },
    json(v) {
      this.body = v;
      return this;
    },
  };
}

async function callClock(api, path, method = 'GET', headers = {}, body = undefined) {
  const res = makeRes();
  await api({ originalUrl: CLOCK_PATH + path, method, headers, body, ip: '203.0.113.10' }, res);
  return res;
}

async function callJourney(api, path, { method = 'POST', cookie = '', origin = ORIGIN, secFetchSite = 'same-origin', body = {}, ip = '203.0.113.10' } = {}) {
  const headers = {
    ...(cookie ? { cookie } : {}),
    ...(method === 'POST' ? { origin, 'content-type': 'application/json', 'sec-fetch-site': secFetchSite } : {}),
  };
  const res = makeRes();
  await api({ originalUrl: JOURNEY_PATH + path, method, headers, body: method === 'POST' ? body : undefined, ip }, res);
  return res;
}

function extractCookie(res) {
  const raw = res.headers['Set-Cookie'];
  return raw ? raw.split(';')[0] : '';
}

function setupHarness(startTime = Date.parse('2026-12-22T12:00:00+08:00')) {
  let clock = startTime;
  const store = makeMemoryStore();
  const chicoCode = makeCode();
  const chicaCode = makeCode();
  store.docs.set(`invite-${journeyDigest(chicoCode)}`, {
    role: 'chico',
    version: 'v1',
    expiresAt: JOURNEY_END,
  });
  store.docs.set(`invite-${journeyDigest(chicaCode)}`, {
    role: 'chica',
    version: 'v1',
    expiresAt: JOURNEY_END,
  });
  const journeyApi = createJourneyApi({ store, now: () => clock });
  const clockApi = createDoomsdayClockApi({ now: () => clock, journeyApi, journeyStore: store });
  return {
    store,
    chicoCode,
    chicaCode,
    journeyApi,
    clockApi,
    setNow(next) {
      clock = next;
    },
    advance(ms) {
      clock += ms;
    },
    getNow() {
      return clock;
    },
  };
}

const TEST_PINS = { chico: '0123', chica: '9876' };
async function seedFixedPins(h) {
  for (const role of ['chico', 'chica']) {
    const salt = randomBytes(16).toString('hex');
    h.store.docs.set(`pin-${role}`, {
      role, version: 'v1', salt, codeHash: await hashJourneyPin(TEST_PINS[role], salt), expiresAt: JOURNEY_END,
    });
  }
}

test('fixed PINs work directly and repeatedly for both roles without prior invitations', async () => {
  const h = setupHarness();
  await seedFixedPins(h);
  h.store.docs.delete(`invite-${journeyDigest(h.chicoCode)}`);
  h.store.docs.delete(`invite-${journeyDigest(h.chicaCode)}`);
  for (const role of ['chico', 'chica']) {
    const login = await callJourney(h.journeyApi, '/session', {
      body: { code: TEST_PINS[role], acceptPrivateView: true, role: role === 'chico' ? 'chica' : 'chico' },
    });
    assert.equal(login.statusCode, 200);
    assert.match(login.headers['Set-Cookie'], /HttpOnly/);
    assert.match(login.headers['Set-Cookie'], /Secure/);
    const cookie = extractCookie(login);
    const state = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie });
    assert.equal(state.body.role, role);
    assert.equal(state.body.own, null);
    assert.equal(h.store.docs.get(`pin-${role}`).usedAt, undefined);
    assert.equal(h.store.docs.get(`pin-${role}`).code, undefined);
    assert.notEqual(h.store.docs.get(`pin-${role}`).codeHash, TEST_PINS[role]);
    const out = await callJourney(h.journeyApi, '/logout', { cookie, body: { csrf: state.body.csrf } });
    assert.equal(out.statusCode, 200);
    const again = await callJourney(h.journeyApi, '/session', { body: { code: TEST_PINS[role], acceptPrivateView: true } });
    assert.equal(again.statusCode, 200);
    assert.notEqual(extractCookie(again), cookie);
  }
});

test('fixed PIN sign-in retains leading zeros, agreement, origin and version checks', async () => {
  const h = setupHarness();
  await seedFixedPins(h);
  for (const code of [123, '123', '12345', null, 'abcd']) {
    const invalid = await callJourney(h.journeyApi, '/session', { body: { code, acceptPrivateView: true } });
    assert.equal(invalid.statusCode, 401);
  }
  const noAgree = await callJourney(h.journeyApi, '/session', { body: { code: TEST_PINS.chico, acceptPrivateView: false } });
  assert.equal(noAgree.statusCode, 401);
  const wrongOrigin = await callJourney(h.journeyApi, '/session', {
    origin: 'https://evil.example', body: { code: TEST_PINS.chico, acceptPrivateView: true },
  });
  assert.equal(wrongOrigin.statusCode, 403);
  const old = h.store.docs.get('pin-chico');
  h.store.docs.set('pin-chico', { ...old, version: 'old-version' });
  const rotated = await callJourney(h.journeyApi, '/session', { body: { code: TEST_PINS.chico, acceptPrivateView: true } });
  assert.equal(rotated.statusCode, 401);
});

test('fixed PIN failures have an event-wide limit even across different IP addresses', async () => {
  const h = setupHarness();
  await seedFixedPins(h);
  for (let i = 0; i < 10; i++) {
    const wrong = await callJourney(h.journeyApi, '/session', {
      ip: `198.51.100.${i + 1}`, body: { code: '1111', acceptPrivateView: true },
    });
    assert.equal(wrong.statusCode, 401);
  }
  const blocked = await callJourney(h.journeyApi, '/session', {
    ip: '198.51.100.99', body: { code: TEST_PINS.chico, acceptPrivateView: true },
  });
  assert.equal(blocked.statusCode, 429);
  assert.equal(blocked.body.error, 'pin_locked');
  assert.equal(blocked.headers['Set-Cookie'], undefined);
});

test('public time is non-sensitive, deterministic and never cacheable', async () => {
  const api = createDoomsdayClockApi({ now: () => 123456 });
  const res = await callClock(api, '/time');
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { now: 123456 });
  assert.match(res.headers['Cache-Control'], /no-store/);
  assert.equal((await callClock(api, '/time', 'POST')).statusCode, 405);
});

test('public capabilities honestly report unconfigured independent identities and reject non-GET', async () => {
  const api = createDoomsdayClockApi({ now: () => 123456 });
  assert.deepEqual((await callClock(api, '/capabilities')).body, {
    sharingEnabled: false,
    reason: 'verified_participants_not_configured',
  });
  assert.equal((await callClock(api, '/capabilities', 'POST')).statusCode, 405);
});

test('all journey operations fail closed when journeyApi is absent', async () => {
  const api = createDoomsdayClockApi({ now: () => 123456 });
  for (const path of ['', '/state', '/session', '/share/start', '/share/update', '/share/stop', '/check-in', '/logout', '/state?as=chica']) {
    for (const method of ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']) {
      const res = await callClock(api, '/journey' + path, method, {
        authorization: 'Bearer unverified',
        origin: 'https://evil.example',
      }, { as: 'chico', lat: 0, lng: 0 });
      assert.equal(res.statusCode, 401, `${method} ${path}`);
      assert.deepEqual(res.body, { error: 'private_journey_unavailable' });
      assert.match(res.headers['Cache-Control'], /no-store/);
    }
  }
});

test('one-time invites, replay resistance, CSRF, origin and Sec-Fetch-Site checks hold', async () => {
  const h = setupHarness();

  // Bad origin rejected
  const badOrigin = await callJourney(h.journeyApi, '/session', {
    origin: 'https://evil.example',
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  assert.equal(badOrigin.statusCode, 403);

  // Cross-site Sec-Fetch-Site rejected
  const crossSite = await callJourney(h.journeyApi, '/session', {
    secFetchSite: 'cross-site',
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  assert.equal(crossSite.statusCode, 403);

  // Missing agreement checkbox rejected
  const noAgree = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicoCode, acceptPrivateView: false },
  });
  assert.equal(noAgree.statusCode, 401);

  // Valid exchange succeeds and issues hardened HttpOnly/Secure/SameSite=Strict cookie
  const ok = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  assert.equal(ok.statusCode, 200);
  assert.match(ok.headers['Set-Cookie'], /HttpOnly/);
  assert.match(ok.headers['Set-Cookie'], /Secure/);
  assert.match(ok.headers['Set-Cookie'], /SameSite=Strict/);
  assert.match(ok.headers['Set-Cookie'], new RegExp(`Path=${JOURNEY_PATH}`));
  const chicoCookie = extractCookie(ok);

  // Replaying same one-time code fails
  const replay = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  assert.equal(replay.statusCode, 401);

  // Missing CSRF on mutation fails
  const state = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicoCookie });
  assert.equal(state.statusCode, 200);
  assert.equal(state.body.role, 'chico');
  const badCsrf = await callJourney(h.journeyApi, '/share/start', {
    cookie: chicoCookie,
    body: { durationMinutes: 60, consentVersion: 1, csrf: 'wrong' },
  });
  assert.equal(badCsrf.statusCode, 403);
  assert.equal(badCsrf.body.error, 'csrf');
});

test('both participants, cadence limit, freshness tiers, coarse last-known, scrub, stop and delayed-update rejection', async () => {
  const h = setupHarness();

  const chicoSign = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  const chicaSign = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicaCode, acceptPrivateView: true },
    ip: '203.0.113.11',
  });
  const chicoCookie = extractCookie(chicoSign);
  const chicaCookie = extractCookie(chicaSign);

  const chicoState = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicoCookie });
  const chicaState = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicaCookie });

  // Start Chico 4h lease (capped to event end / session)
  const started = await callJourney(h.journeyApi, '/share/start', {
    cookie: chicoCookie,
    body: { durationMinutes: 240, consentVersion: 1, csrf: chicoState.body.csrf },
  });
  assert.equal(started.statusCode, 200);
  const leaseId = started.body.own.leaseId;
  assert.equal(started.body.shares.find(s => s.role === 'chico').status, 'waiting');
  assert.equal(started.body.shares.find(s => s.role === 'chica').status, 'not-sharing');

  // Initial fix with fine accuracy -> live
  const fix1Time = h.getNow();
  const upd1 = await callJourney(h.journeyApi, '/share/update', {
    cookie: chicoCookie,
    body: {
      leaseId,
      lat: 14.623456,
      lng: 121.084321,
      accuracyMeters: 45,
      capturedAt: fix1Time,
      csrf: chicoState.body.csrf,
    },
  });
  assert.equal(upd1.statusCode, 200);

  // Chica sees Chico live
  const chicaSeesLive = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicaCookie });
  assert.equal(chicaSeesLive.body.shares.find(s => s.role === 'chico').status, 'live');

  // Update too soon (<15s) rejected
  const tooSoon = await callJourney(h.journeyApi, '/share/update', {
    cookie: chicoCookie,
    body: {
      leaseId,
      lat: 14.624,
      lng: 121.085,
      accuracyMeters: 45,
      capturedAt: fix1Time + 5000,
      csrf: chicoState.body.csrf,
    },
  });
  assert.equal(tooSoon.statusCode, 429);

  // Optional check-in allowed while active lease exists
  const ci = await callJourney(h.journeyApi, '/check-in', {
    cookie: chicoCookie,
    body: { status: 'on-my-way', csrf: chicoState.body.csrf },
  });
  assert.equal(ci.statusCode, 200);
  assert.equal(ci.body.shares.find(s => s.role === 'chico').checkIn, 'on-my-way');

  // After 2 minutes -> coarse last-known (~1 km, rounded to 0.01 deg)
  h.advance(FRESH_MS + 1000);
  const lastKnown = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicaCookie });
  const lkShare = lastKnown.body.shares.find(s => s.role === 'chico');
  assert.equal(lkShare.status, 'last-known');
  assert.equal(lkShare.fix.accuracyMeters, 1000);
  assert.equal(lkShare.fix.lat, 14.62);
  assert.equal(lkShare.fix.lng, 121.08);

  // After 30 minutes -> fix scrubbed, lease still active without coordinates
  h.setNow(fix1Time + LAST_KNOWN_MS + 1000);
  const scrubbed = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicaCookie });
  const sShare = scrubbed.body.shares.find(s => s.role === 'chico');
  assert.equal(sShare.status, 'no-recent-update');
  assert.equal(sShare.fix, undefined);
  // Stored lease expireAt stays full 4h window, fix doc was deleted separately
  assert.equal(h.store.docs.get('share-chico').expireAt.getTime(), started.body.own.expiresAt);
  assert.equal(h.store.docs.has('fix-chico'), false);

  // Stop sharing deletes position and rejects delayed updates
  const stopped = await callJourney(h.journeyApi, '/share/stop', {
    cookie: chicoCookie,
    body: { csrf: chicoState.body.csrf },
  });
  assert.equal(stopped.statusCode, 200);
  assert.equal(stopped.body.own, null);
  assert.equal(stopped.body.shares.find(s => s.role === 'chico').status, 'not-sharing');

  const delayed = await callJourney(h.journeyApi, '/share/update', {
    cookie: chicoCookie,
    body: {
      leaseId,
      lat: 14.625,
      lng: 121.086,
      accuracyMeters: 25,
      capturedAt: h.getNow(),
      csrf: chicoState.body.csrf,
    },
  });
  assert.equal(delayed.statusCode, 409);

  // Logout clears cookie and revokes session
  const out = await callJourney(h.journeyApi, '/logout', {
    cookie: chicaCookie,
    body: { csrf: chicaState.body.csrf },
  });
  assert.equal(out.statusCode, 200);
  assert.match(out.headers['Set-Cookie'], /Max-Age=0/);
  assert.match(out.headers['Set-Cookie'], /Expires=Thu, 01 Jan 1970/);
  const afterOut = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicaCookie });
  assert.equal(afterOut.statusCode, 401);
});

test('reveal-night login stays valid through Dec 23 screening while keeping invite single-use', async () => {
  const h = setupHarness(Date.parse('2026-12-21T23:11:00+08:00'));
  const signIn = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  assert.equal(signIn.statusCode, 200);
  const cookie = extractCookie(signIn);

  // Dec 23 10:00 AM PHT — still authenticated
  h.setNow(Date.parse('2026-12-23T10:00:00+08:00'));
  const dec23Morning = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie });
  assert.equal(dec23Morning.statusCode, 200);
  assert.equal(dec23Morning.body.role, 'chico');

  // Dec 23 2:45 PM PHT — still authenticated through screening
  h.setNow(Date.parse('2026-12-23T14:45:00+08:00'));
  const dec23Show = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie });
  assert.equal(dec23Show.statusCode, 200);

  // Consumed invitation remains permanently rejected
  const replay = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicoCode, acceptPrivateView: true },
    ip: '203.0.113.55',
  });
  assert.equal(replay.statusCode, 401);

  // Past event end -> 410
  h.setNow(JOURNEY_END + 1000);
  const afterEnd = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie });
  assert.equal(afterEnd.statusCode, 410);
});

test('Firestore TTL deletion of 30m fix doc without polling never deletes active 4h consent lease', async () => {
  const startMs = Date.parse('2026-12-22T12:00:00+08:00');
  const h = setupHarness(startMs);
  const chicoSign = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  const chicoCookie = extractCookie(chicoSign);
  const init = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicoCookie });
  const started = await callJourney(h.journeyApi, '/share/start', {
    cookie: chicoCookie,
    body: { durationMinutes: 240, consentVersion: 1, csrf: init.body.csrf },
  });
  const leaseId = started.body.own.leaseId;
  const upd = await callJourney(h.journeyApi, '/share/update', {
    cookie: chicoCookie,
    body: {
      leaseId,
      lat: 14.622,
      lng: 121.084,
      accuracyMeters: 30,
      capturedAt: startMs,
      csrf: init.body.csrf,
    },
  });
  assert.equal(upd.statusCode, 200);

  // Verify separate TTLs and zero coordinates on the lease document
  const leaseDoc = h.store.docs.get('share-chico');
  const fixDoc = h.store.docs.get('fix-chico');
  assert.equal(leaseDoc.expireAt.getTime(), startMs + 240 * 60000);
  assert.equal(fixDoc.expireAt.getTime(), startMs + LAST_KNOWN_MS);
  assert.equal(leaseDoc.lat, undefined);
  assert.equal(leaseDoc.lng, undefined);

  // Simulate asynchronous Firestore TTL sweep 60 minutes later with ZERO intermediate reads
  h.advance(60 * 60000);
  for (const [id, doc] of [...h.store.docs.entries()]) {
    if (doc?.expireAt instanceof Date && doc.expireAt.getTime() <= h.getNow()) {
      h.store.docs.delete(id);
    }
  }
  assert.equal(h.store.docs.has('fix-chico'), false);
  assert.equal(h.store.docs.has('share-chico'), true);

  // Returning participant keeps valid consent lease, shows no-recent-update, and resumes cleanly
  const returned = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: chicoCookie });
  assert.equal(returned.statusCode, 200);
  assert.equal(returned.body.own.leaseId, leaseId);
  assert.equal(returned.body.shares.find(s => s.role === 'chico').status, 'no-recent-update');
  assert.equal(returned.body.shares.find(s => s.role === 'chico').fix, undefined);

  const resumedFix = await callJourney(h.journeyApi, '/share/update', {
    cookie: chicoCookie,
    body: {
      leaseId,
      lat: 14.626,
      lng: 121.085,
      accuracyMeters: 25,
      capturedAt: h.getNow(),
      csrf: init.body.csrf,
    },
  });
  assert.equal(resumedFix.statusCode, 200);
  assert.equal(resumedFix.body.shares.find(s => s.role === 'chico').status, 'live');
});

test('24-hour sharing expires independently for both participants without renewal by reads', async () => {
  const startMs = Date.parse('2026-12-21T23:11:00+08:00');
  const h = setupHarness(startMs);
  const participants = [];
  for (const role of ['chico', 'chica']) {
    const signedIn = await callJourney(h.journeyApi, '/session', {
      body: { code: h[`${role}Code`], acceptPrivateView: true },
    });
    const cookie = extractCookie(signedIn);
    const state = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie });
    const started = await callJourney(h.journeyApi, '/share/start', {
      cookie, body: { durationMinutes: 1440, consentVersion: 1, csrf: state.body.csrf },
    });
    assert.equal(started.statusCode, 200);
    assert.equal(started.body.own.expiresAt, startMs + 86400000);
    const update = await callJourney(h.journeyApi, '/share/update', {
      cookie,
      body: { leaseId: started.body.own.leaseId, csrf: state.body.csrf, lat: 0, lng: 0, accuracyMeters: 10, capturedAt: startMs },
    });
    assert.equal(update.statusCode, 200);
    assert.equal(h.store.docs.get(`fix-${role}`).expireAt.getTime(), startMs + LAST_KNOWN_MS);
    assert.equal(h.store.docs.get(`share-${role}`).expireAt.getTime(), startMs + 86400000);
    participants.push({ role, cookie, csrf: state.body.csrf, leaseId: started.body.own.leaseId });
  }

  h.setNow(startMs + 86400000 - 1000);
  for (const participant of participants) {
    const beforeExpiry = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: participant.cookie });
    assert.equal(beforeExpiry.body.own.expiresAt, startMs + 86400000);
    assert.equal(beforeExpiry.body.own.leaseId, participant.leaseId);
    assert.equal(beforeExpiry.body.shares.find(s => s.role === participant.role).fix, undefined);
  }

  h.setNow(startMs + 86400000);
  for (const participant of participants) {
    const expired = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie: participant.cookie });
    assert.equal(expired.body.own, null);
    assert.equal(expired.body.shares.find(s => s.role === participant.role).status, 'not-sharing');
    assert.equal(h.store.docs.has(`share-${participant.role}`), false);
  }
});

test('24-hour requests remain capped by authentication/event expiry and longer durations are rejected', async () => {
  const startMs = JOURNEY_END - 2 * 3600000;
  const h = setupHarness(startMs);
  const signedIn = await callJourney(h.journeyApi, '/session', {
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  const cookie = extractCookie(signedIn);
  const state = await callJourney(h.journeyApi, '/state', { method: 'GET', cookie });
  const body = { durationMinutes: 1440, consentVersion: 1, csrf: state.body.csrf };
  const capped = await callJourney(h.journeyApi, '/share/start', { cookie, body });
  assert.equal(capped.statusCode, 200);
  assert.equal(capped.body.own.expiresAt, JOURNEY_END);
  for (const durationMinutes of [1441, 2880, -1, 1439.5, '1440', null]) {
    const rejected = await callJourney(h.journeyApi, '/share/start', { cookie, body: { ...body, durationMinutes } });
    assert.equal(rejected.statusCode, 400);
    assert.equal(rejected.body.error, 'invalid_duration');
  }

  // Stop remains effective throughout the longer window and invalidates its old lease.
  const stopped = await callJourney(h.journeyApi, '/share/stop', { cookie, body: { csrf: state.body.csrf } });
  assert.equal(stopped.body.own, null);
  const delayed = await callJourney(h.journeyApi, '/share/update', {
    cookie, body: { leaseId: capped.body.own.leaseId, csrf: state.body.csrf, lat: 0, lng: 0, accuracyMeters: 10, capturedAt: startMs },
  });
  assert.equal(delayed.statusCode, 409);
});

test('event end and unconfigured room fail closed, and invite brute force is rate-limited', async () => {
  const h = setupHarness();
  for (let i = 0; i < 12; i++) {
    const res = await callJourney(h.journeyApi, '/session', {
      ip: '198.51.100.7',
      body: { code: makeCode(), acceptPrivateView: true },
    });
    assert.equal(res.statusCode, 401);
  }
  const limited = await callJourney(h.journeyApi, '/session', {
    ip: '198.51.100.7',
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  assert.equal(limited.statusCode, 429);

  // Event ended
  h.setNow(JOURNEY_END + 1000);
  const ended = await callJourney(h.journeyApi, '/session', {
    ip: '198.51.100.8',
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  assert.equal(ended.statusCode, 410);

  // Disabled config
  h.setNow(Date.parse('2026-12-22T12:00:00+08:00'));
  h.store.setConfig({ enabled: false, privacyVerified: false, version: 'v1' });
  const disabled = await callJourney(h.journeyApi, '/session', {
    ip: '198.51.100.9',
    body: { code: h.chicoCode, acceptPrivateView: true },
  });
  assert.equal(disabled.statusCode, 503);
});
