import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import {
  CARE_PACKAGE_PATH,
  createCarePackageApi,
  deriveMysteryState,
  hashIp,
  hashOwnerPassphrase,
} from '../src/care-package.js';

function createMemoryStore(initialState = null, initialReveal = null) {
  let state = initialState ? { ...initialState } : null;
  let reveal = initialReveal ? structuredClone(initialReveal) : null;
  const attempts = new Map();
  const devices = new Map();
  const enrollTokens = new Map();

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
    async putDevice(id, value) {
      devices.set(id, { ...value });
    },
    async readDevice(id) {
      const d = devices.get(id);
      return d ? { ...d } : null;
    },
    async deleteDevice(id) {
      devices.delete(id);
    },
    async putEnrollToken(id, value) {
      enrollTokens.set(id, { ...value });
    },
    async consumeEnrollToken(id, now) {
      const data = enrollTokens.get(id);
      enrollTokens.delete(id);
      if (!data || !Number.isFinite(data.expiresAt) || data.expiresAt <= now) return null;
      return { ...data };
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

test('device enrollment cookie and IP allowlist restrict Chico dispatch visibility and admin actions', async () => {
  const currentNow = Date.parse('2026-12-15T10:00:00+08:00');
  const keithIp = '203.0.113.42';
  const chicaIp = '198.51.100.7';
  const { store, passphrase } = await setupConfiguredStore({
    allowedIpHashes: [hashIp(keithIp)],
    requireDeviceOrIp: true,
    deviceVersion: 1,
  });

  // Mint one-time enrollment token
  const rawToken = randomBytes(24).toString('base64url');
  const tokenHash = createHash('sha256').update(rawToken).digest('hex');
  await store.putEnrollToken(tokenHash, {
    createdAt: currentNow,
    expiresAt: currentNow + 900000,
    label: 'Keith Phone',
  });

  const api = createCarePackageApi({ store, now: () => currentNow });

  // 1. Chica's normal request gets canManage: false and never sees allowedIpHashes
  let res = mockRes();
  await api(
    {
      method: 'GET',
      originalUrl: `${CARE_PACKAGE_PATH}/mystery`,
      headers: { 'fastly-client-ip': chicaIp },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.canManage, false);
  assert.equal(res.body.allowedIpHashes, undefined);

  // 2. Chica cannot call admin schedule even if she somehow guessed passphrase
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/schedule`,
      headers: { origin: 'https://chica.keicodes.dev', 'fastly-client-ip': chicaIp },
      body: { passphrase, targetAt: '2026-12-25T23:11:00+08:00' },
    },
    res
  );
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.error, 'device_not_authorized');

  // 3. Keith's allowlisted IP gets canManage: true
  res = mockRes();
  await api(
    {
      method: 'GET',
      originalUrl: `${CARE_PACKAGE_PATH}/mystery`,
      headers: { 'x-forwarded-for': `${keithIp}, 10.0.0.1` },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.canManage, true);
  assert.equal(res.body.ipAuthorized, true);

  // 4. Keith enrolls his phone on a roaming IP using the one-time token
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/enroll`,
      headers: { origin: 'https://chica.keicodes.dev', 'fastly-client-ip': '192.0.2.88' },
      body: { token: rawToken },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.canManage, true);
  assert.equal(res.body.deviceAuthorized, true);
  const setCookie = res.headers['set-cookie'];
  assert.ok(setCookie && setCookie.startsWith('__session='));
  assert.ok(setCookie.includes('Path=/date/api/care-package'));
  assert.ok(setCookie.includes('HttpOnly'));
  const sessionCookie = setCookie.split(';')[0];

  // Reusing the same enrollment token fails
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/enroll`,
      headers: { origin: 'https://chica.keicodes.dev', 'fastly-client-ip': '192.0.2.88' },
      body: { token: rawToken },
    },
    res
  );
  assert.equal(res.statusCode, 401);

  // Enrolled device on non-allowlisted IP still has canManage: true and can trust its IP
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/trust-ip`,
      headers: {
        origin: 'https://chica.keicodes.dev',
        'fastly-client-ip': '192.0.2.88',
        cookie: sessionCookie,
      },
      body: { passphrase },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ipAuthorized, true);

  // Logout device clears cookie and revokes session
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/logout-device`,
      headers: {
        origin: 'https://chica.keicodes.dev',
        'fastly-client-ip': '192.0.2.99',
        cookie: sessionCookie,
      },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.canManage, false);
  assert.ok(res.headers['set-cookie'].includes('Max-Age=0'));

  // Replaying old cookie after logout fails
  res = mockRes();
  await api(
    {
      method: 'GET',
      originalUrl: `${CARE_PACKAGE_PATH}/mystery`,
      headers: { 'fastly-client-ip': '192.0.2.99', cookie: sessionCookie },
    },
    res
  );
  assert.equal(res.body.canManage, false);
});

test('reveal-content and release securely store and reveal Chico message and https tracking link only after targetAt', async () => {
  let currentNow = Date.parse('2026-12-18T10:00:00+08:00');
  const keithIp = '203.0.113.42';
  const { store, passphrase } = await setupConfiguredStore({
    targetAt: '2026-12-20T23:11:00+08:00',
    allowedIpHashes: [hashIp(keithIp)],
    requireDeviceOrIp: true,
  });
  const api = createCarePackageApi({ store, now: () => currentNow });

  // Reject unsafe non-https tracking links
  let res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/reveal-content`,
      headers: { origin: 'https://chica.keicodes.dev', 'fastly-client-ip': keithIp },
      body: { passphrase, revealMessage: 'Hello', trackingUrl: 'javascript:alert(1)' },
    },
    res
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'invalid_tracking_url');

  // Save draft message & Grab tracking link while still counting down
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/reveal-content`,
      headers: { origin: 'https://chica.keicodes.dev', 'fastly-client-ip': keithIp },
      body: {
        passphrase,
        revealTitle: 'May Padating Na Alaga',
        revealMessage: 'Mahal na mahal kita, Asawaaaa!\nClick mo yung Grab link below.',
        trackingUrl: 'https://app.grab.com/s/test123',
        trackingLabel: 'Track Grab Delivery',
      },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.hasRevealPayload, true);
  assert.equal(res.body.reveal, undefined);

  // Public GET from non-owner IP must NOT leak draft message, ownerDraft, or tracking link before release
  res = mockRes();
  await api(
    {
      method: 'GET',
      originalUrl: `${CARE_PACKAGE_PATH}/mystery`,
      headers: { 'fastly-client-ip': '198.51.100.99' },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.canManage, false);
  assert.equal(res.body.reveal, undefined);
  assert.equal(res.body.ownerDraft, undefined);

  // GET from Keith's allowlisted IP DOES receive ownerDraft so his Dispatch fields stay prefilled
  res = mockRes();
  await api(
    {
      method: 'GET',
      originalUrl: `${CARE_PACKAGE_PATH}/mystery`,
      headers: { 'fastly-client-ip': keithIp },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.canManage, true);
  assert.equal(res.body.reveal, undefined);
  assert.equal(res.body.ownerDraft.title, 'May Padating Na Alaga');
  assert.equal(res.body.ownerDraft.message, 'Mahal na mahal kita, Asawaaaa!\nClick mo yung Grab link below.');
  assert.deepEqual(res.body.ownerDraft.trackingLinks, [
    { label: 'Track Grab Delivery', url: 'https://app.grab.com/s/test123' },
  ]);

  // Advance to target time and authorize release with updated link inline
  currentNow = Date.parse('2026-12-20T23:11:00+08:00');
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/release`,
      headers: { origin: 'https://chica.keicodes.dev', 'fastly-client-ip': keithIp },
      body: {
        passphrase,
        trackingLinks: [
          { label: 'Grab – Watsons', url: 'https://app.grab.com/s/watsons1111' },
          { label: 'Lalamove – Fruits', url: 'https://share.lalamove.com/?id=999' },
        ],
        contentsText: '- KoolFever\n- Pocari Sweat 2L\n• Apples for Cobe',
      },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.state, 'RELEASED');
  assert.equal(res.body.reveal.title, 'May Padating Na Alaga');
  assert.equal(res.body.reveal.message, 'Mahal na mahal kita, Asawaaaa!\nClick mo yung Grab link below.');
  assert.deepEqual(res.body.reveal.trackingLinks, [
    { label: 'Grab – Watsons', url: 'https://app.grab.com/s/watsons1111' },
    { label: 'Lalamove – Fruits', url: 'https://share.lalamove.com/?id=999' },
  ]);
  assert.deepEqual(res.body.reveal.contents, ['KoolFever', 'Pocari Sweat 2L', 'Apples for Cobe']);

  // Owner can load saved draft with passphrase
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/draft`,
      headers: { origin: 'https://chica.keicodes.dev', 'fastly-client-ip': keithIp },
      body: { passphrase },
    },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.draft.trackingLinks.length, 2);
  assert.deepEqual(res.body.draft.contents, ['KoolFever', 'Pocari Sweat 2L', 'Apples for Cobe']);

  // Invalid tracking link inside trackingLinks array is rejected
  res = mockRes();
  await api(
    {
      method: 'POST',
      originalUrl: `${CARE_PACKAGE_PATH}/admin/reveal-content`,
      headers: { origin: 'https://chica.keicodes.dev', 'fastly-client-ip': keithIp },
      body: {
        passphrase,
        trackingLinks: [{ label: 'Bad', url: 'http://insecure.example' }],
      },
    },
    res
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'invalid_tracking_url');
});
