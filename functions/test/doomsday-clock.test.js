import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { CLOCK_PATH, createDoomsdayClockApi } from '../src/doomsday-clock.js';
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
      const result = action({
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
  // Stored lease expireAt should be reset back to full lease expiry so idle paused lease isn't prematurely TTL-deleted
  assert.equal(h.store.docs.get('share-chico').expireAt.getTime(), started.body.own.expiresAt);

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
