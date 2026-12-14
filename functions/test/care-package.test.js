import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import {
  CARE_PACKAGE_PATH,
  createCarePackageApi,
  deriveMysteryState,
  hashOwnerPassphrase,
} from '../src/care-package.js';

function createMemoryStore(initialState = null, initialReveal = null) {
  let state = initialState ? { ...initialState } : null;
  let reveal = initialReveal ? structuredClone(initialReveal) : null;
  const attempts = new Map();

  return {
    async readState() {
      return state ? { ...state } : null;
    },
    async writeState(patch) {
      state = { ...(state || {}), ...patch };
      return { ...state };
    },
    async readRevealContent() {
      return reveal ? structuredClone(reveal) : null;
    },
    async writeRevealContent(payload) {
      reveal = structuredClone(payload);
    },
    async readRevealImage(name) {
      return name === 'secret.jpg' ? Buffer.from([1, 2, 3]) : null;
    },
    async takeAttempt(id, now) {
      const current = attempts.get(id);
      const fresh = !current || now >= current.resetAt;
      const count = fresh ? 0 : current.count;
      if (count >= 12) return false;
      attempts.set(id, { count: count + 1, resetAt: fresh ? now + 900000 : current.resetAt });
      return true;
    },
  };
}

function mockRes() {
  const headers = {};
  return {
    statusCode: 200,
    headers,
    body: null,
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    send(data) {
      this.body = data;
      return this;
    },
  };
}

async function setupConfiguredStore(overrides = {}) {
  const salt = randomBytes(16).toString('hex');
  const passphrase = 'chico-secret-passphrase';
  const codeHash = await hashOwnerPassphrase(passphrase, salt);
  const store = createMemoryStore(
    {
      id: 'mystery-09',
      title: 'Special Delivery No. ???',
      targetAt: null,
      publicMessage: 'Our next comeback is being prepared.',
      released: false,
      archived: false,
      salt,
      codeHash,
      ...overrides,
    },
    {
      title: 'Ang Bagong Padala',
      story: 'Para sa comeback natin, asawaaaa.',
      contents: ['Secret item A'],
      photos: [],
    }
  );
  return { store, passphrase };
}

test('deriveMysteryState enforces state machine and never auto-unlocks', () => {
  const t = Date.parse('2026-12-20T23:11:00+08:00');
  assert.equal(deriveMysteryState(null, t), 'UNSCHEDULED');
  assert.equal(deriveMysteryState({ targetAt: null, released: true }, t), 'UNSCHEDULED');
  assert.equal(deriveMysteryState({ targetAt: '2026-12-20T23:11:00+08:00', released: false }, t - 1000), 'COUNTING_DOWN');
  assert.equal(deriveMysteryState({ targetAt: '2026-12-20T23:11:00+08:00', released: true }, t - 1), 'COUNTING_DOWN');
  assert.equal(deriveMysteryState({ targetAt: '2026-12-20T23:11:00+08:00', released: false }, t), 'AWAITING_CHICO');
  assert.equal(deriveMysteryState({ targetAt: '2026-12-20T23:11:00+08:00', released: false }, t + 60000), 'AWAITING_CHICO');
  assert.equal(deriveMysteryState({ targetAt: '2026-12-20T23:11:00+08:00', released: true }, t), 'RELEASED');
  assert.equal(deriveMysteryState({ targetAt: '2026-12-20T23:11:00+08:00', released: true, archived: true }, t), 'ARCHIVED');
});

test('GET /mystery handles unscheduled, countdown, exact expiry, and expired states without leaking secrets or reveal payload', async () => {
  let currentNow = Date.parse('2026-12-15T10:00:00+08:00');
  const { store } = await setupConfiguredStore({
    targetAt: '2026-12-20T23:11:00+08:00',
  });
  const api = createCarePackageApi({ store, now: () => currentNow });

  // 1. Counting down
  let res = mockRes();
  await api({ method: 'GET', originalUrl: `${CARE_PACKAGE_PATH}/mystery`, headers: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.state, 'COUNTING_DOWN');
  assert.equal(res.body.reveal, undefined);
  assert.equal(res.body.salt, undefined);
  assert.equal(res.body.codeHash, undefined);
  assert.equal(res.headers['cache-control'], 'private, no-store, max-age=0');

  // 2. Exact expiry: remains sealed AWAITING_CHICO
  currentNow = Date.parse('2026-12-20T23:11:00+08:00');
  res = mockRes();
  await api({ method: 'GET', originalUrl: `${CARE_PACKAGE_PATH}/mystery`, headers: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.state, 'AWAITING_CHICO');
  assert.equal(res.body.reveal, undefined);

  // 3. Past expiry: still sealed AWAITING_CHICO
  currentNow = Date.parse('2026-12-21T09:00:00+08:00');
  res = mockRes();
  await api({ method: 'GET', originalUrl: `${CARE_PACKAGE_PATH}/mystery`, headers: {} }, res);
  assert.equal(res.body.state, 'AWAITING_CHICO');
  assert.equal(res.body.reveal, undefined);
});

test('owner release rejects premature attempts, wrong passphrases, cross-origin requests, and releases only at/after targetAt', async () => {
  let currentNow = Date.parse('2026-12-18T12:00:00+08:00');
  const { store, passphrase } = await setupConfiguredStore({
    targetAt: '2026-12-20T23:11:00+08:00',
  });
  const api = createCarePackageApi({ store, now: () => currentNow });

  // Cross-origin blocked
  let res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/release`,
      headers: { origin: 'https://evil.example' },
      body: { passphrase },
    },
    res
  );
  assert.equal(res.statusCode, 403);

  // Wrong passphrase blocked
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/release`,
      headers: { origin: 'https://chica.keicodes.dev' },
      body: { passphrase: 'wrong-password-123' },
    },
    res
  );
  assert.equal(res.statusCode, 401);

  // Premature release blocked even with valid passphrase
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/release`,
      headers: { origin: 'https://chica.keicodes.dev' },
      body: { passphrase },
    },
    res
  );
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.error, 'too_early');

  // Protected reveal image blocked while sealed
  res = mockRes();
  await api({ method: 'GET', originalUrl: `${CARE_PACKAGE_PATH}/reveal-image/secret.jpg`, headers: {} }, res);
  assert.equal(res.statusCode, 403);

  // Advance clock to exact comeback time and authorize reveal
  currentNow = Date.parse('2026-12-20T23:11:00+08:00');
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/release`,
      headers: { origin: 'https://chica.keicodes.dev' },
      body: { passphrase },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.state, 'RELEASED');
  assert.equal(res.body.reveal.title, 'Ang Bagong Padala');
  assert.equal(res.body.salt, undefined);
  assert.equal(res.body.codeHash, undefined);

  // Protected reveal image now served
  res = mockRes();
  await api({ method: 'GET', originalUrl: `${CARE_PACKAGE_PATH}/reveal-image/secret.jpg`, headers: {} }, res);
  assert.equal(res.statusCode, 200);

  // Re-seal hides reveal payload again
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/seal`,
      headers: { origin: 'https://chica.keicodes.dev' },
      body: { passphrase },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.state, 'AWAITING_CHICO');
  assert.equal(res.body.reveal, undefined);
});

test('owner schedule updates targetAt and rate limits repeated bad passphrases', async () => {
  const currentNow = Date.parse('2026-12-15T10:00:00+08:00');
  const { store, passphrase } = await setupConfiguredStore();
  const api = createCarePackageApi({ store, now: () => currentNow });

  let res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/schedule`,
      headers: { origin: 'https://chica.keicodes.dev' },
      body: { passphrase, targetAt: '2026-12-25T23:11:00+08:00', publicMessage: 'Sabay natin buksan!' },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.state, 'COUNTING_DOWN');
  assert.equal(res.body.targetAt, '2026-12-25T23:11:00+08:00');
  assert.equal(res.body.publicMessage, 'Sabay natin buksan!');

  for (let i = 0; i < 12; i++) {
    const bad = mockRes();
    await api(
      {
        method: 'POST',
        originalUrl: `${CARE_PACKAGE_PATH}/admin/release`,
        headers: { origin: 'https://chica.keicodes.dev' },
        ip: '1.2.3.4',
        body: { passphrase: 'bad-passphrase-attempt' },
      },
      bad
    );
    assert.equal(bad.statusCode, 401);
  }
  const throttled = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/release`,
      headers: { origin: 'https://chica.keicodes.dev' },
      ip: '1.2.3.4',
      body: { passphrase: 'bad-passphrase-attempt' },
    },
    throttled
  );
  assert.equal(throttled.statusCode, 429);
});
