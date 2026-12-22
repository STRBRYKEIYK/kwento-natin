import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import {
  ASSET_MAP,
  RELEASE_ISO,
  RELEASE_MS,
  SECRET_PATH,
  createDoomsdaySecretApi,
  currentReleaseState,
} from '../src/doomsday-secret.js';

const ORIGIN = 'https://chica.keicodes.dev';
const INVITE_MS = Date.parse('2026-12-22T23:11:00+08:00');
const ONE_SEC_BEFORE_MS = RELEASE_MS - 1000;
const ONE_MS_BEFORE_MS = RELEASE_MS - 1;
const MOVIE_MS = Date.parse('2026-12-23T14:45:00+08:00');
const AFTER_MS = Date.parse('2026-12-24T12:00:00+08:00');

// Strictly spoiler-free synthetic fixtures for automated tests.
const SYNTHETIC_REVEAL = {
  title: 'TEST REVEAL',
  pairHeadline: 'PARTNER A × PARTNER B',
  pairSubhead: 'SYNTHETIC TEST',
  gallery: [{ id: 'v1', label: 'Angle', url: `${SECRET_PATH}/asset/v1`, w: 100, h: 100, alt: 'Synthetic image' }],
  letterTitle: 'Synthetic Note',
  letterParagraphs: [{ kind: 'body', text: 'Synthetic paragraph for time-lock verification.' }],
};

const SYNTHETIC_FILES = {
  'v1.jpg': Buffer.from('0123456789abcdef'),
  'v2.jpg': Buffer.from('fedcba9876543210'),
  'v3.jpg': Buffer.from('aaaabbbbccccdddd'),
  'v4.jpg': Buffer.from('1111222233334444'),
  's1.jpg': Buffer.from('synthetic-box-photo'),
  's2.jpg': Buffer.from('synthetic-bag-photo'),
  'm1.glb': Buffer.from('glTF-synthetic-binary-0123456789'),
};

function makeStore({ reveal = SYNTHETIC_REVEAL, files = SYNTHETIC_FILES, onAccess = () => {} } = {}) {
  return {
    async readReveal() {
      onAccess('reveal');
      return reveal;
    },
    async readAssetMeta(name) {
      onAccess(`meta:${name}`);
      const buf = files[name];
      return buf ? { size: buf.length, contentType: 'application/octet-stream' } : null;
    },
    openAssetStream(name, range) {
      onAccess(`stream:${name}`);
      const buf = files[name];
      if (!buf) return null;
      const slice = range ? buf.subarray(range.start, range.end + 1) : buf;
      return Readable.from([slice]);
    },
  };
}

function makeRes() {
  const chunks = [];
  return {
    statusCode: 200,
    headers: {},
    headersSent: false,
    body: null,
    ended: false,
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(value) {
      this.headersSent = true;
      this.body = value;
      this.ended = true;
      return this;
    },
    send(value) {
      this.headersSent = true;
      this.body = value;
      this.ended = true;
      return this;
    },
    end() {
      this.headersSent = true;
      this.ended = true;
      return this;
    },
    write(chunk) {
      this.headersSent = true;
      chunks.push(Buffer.from(chunk));
      return true;
    },
    rawBuffer() {
      return Buffer.concat(chunks);
    },
    on(event, handler) {
      if (event === 'finish') this._onFinish = handler;
      if (event === 'close') this._onClose = handler;
    },
    emit(event) {
      if (event === 'end' || event === 'finish') {
        this.ended = true;
        this._onFinish?.();
        this._onClose?.();
      }
    },
    removeListener() {},
    once() {},
  };
}

async function call(api, path, { method = 'GET', headers = {}, body = undefined } = {}) {
  const res = makeRes();
  await api({ originalUrl: `${SECRET_PATH}${path}`, method, headers, body }, res);
  return res;
}

test('canonical release timestamp equals 2026-12-23T14:00:00+08:00 and 14h49m from 11:11 PM', () => {
  assert.equal(RELEASE_ISO, '2026-12-23T14:00:00+08:00');
  assert.equal(RELEASE_MS, Date.parse('2026-12-23T06:00:00.000Z'));
  assert.equal(RELEASE_MS - INVITE_MS, (14 * 3600 + 49 * 60) * 1000);
  assert.equal(currentReleaseState(INVITE_MS).phase, 'locked');
  assert.equal(currentReleaseState(ONE_MS_BEFORE_MS).phase, 'locked');
  assert.equal(currentReleaseState(RELEASE_MS).phase, 'ready');
  assert.equal(currentReleaseState(MOVIE_MS).phase, 'ready');
});

test('status returns only generic non-cacheable clock fields before and after release', async () => {
  let clock = INVITE_MS;
  const api = createDoomsdaySecretApi({ store: makeStore(), now: () => clock });

  const locked = await call(api, '/status');
  assert.equal(locked.statusCode, 200);
  assert.deepEqual(locked.body, {
    ok: true,
    serverNowMs: INVITE_MS,
    unlockAtMs: RELEASE_MS,
    phase: 'locked',
  });
  assert.equal(locked.headers['Cache-Control'], 'private, no-store, max-age=0');
  assert.equal(locked.headers['Pragma'], 'no-cache');
  assert.equal(locked.headers['X-Content-Type-Options'], 'nosniff');
  assert.match(locked.headers['X-Robots-Tag'], /noindex/);

  clock = RELEASE_MS;
  const ready = await call(api, '/status');
  assert.equal(ready.statusCode, 200);
  assert.deepEqual(ready.body, {
    ok: true,
    serverNowMs: RELEASE_MS,
    unlockAtMs: RELEASE_MS,
    phase: 'ready',
  });
  assert.equal(ready.body.reveal, undefined);

  const wrongMethod = await call(api, '/status', { method: 'POST' });
  assert.equal(wrongMethod.statusCode, 405);
  assert.equal(wrongMethod.headers.Allow, 'GET');
});

test('POST /reveal fails closed before release even with client-submitted timestamps or bypass query', async () => {
  const accesses = [];
  const api = createDoomsdaySecretApi({
    store: makeStore({ onAccess: evt => accesses.push(evt) }),
    now: () => ONE_SEC_BEFORE_MS,
  });

  const locked = await call(api, '/reveal?unlock=true&preview=1', {
    method: 'POST',
    headers: { origin: ORIGIN, 'sec-fetch-site': 'same-origin' },
    body: { now: AFTER_MS, force: true, unlock: true },
  });
  assert.equal(locked.statusCode, 403);
  assert.equal(locked.body.ok, false);
  assert.equal(locked.body.error, 'locked');
  assert.equal(locked.body.phase, 'locked');
  assert.equal(locked.body.reveal, undefined);
  assert.deepEqual(accesses, []);

  // Cross-origin & wrong method checks
  const badOrigin = await call(api, '/reveal', {
    method: 'POST',
    headers: { origin: 'https://evil.example' },
  });
  assert.equal(badOrigin.statusCode, 403);
  assert.equal(badOrigin.body.error, 'origin');

  const crossSite = await call(api, '/reveal', {
    method: 'POST',
    headers: { origin: ORIGIN, 'sec-fetch-site': 'cross-site' },
  });
  assert.equal(crossSite.statusCode, 403);

  const wrongMethod = await call(api, '/reveal', { method: 'GET' });
  assert.equal(wrongMethod.statusCode, 405);
  assert.equal(wrongMethod.headers.Allow, 'POST');
});

test('ALL asset GET, HEAD, Range, guessed IDs, and query variants return identical 403 pre-release without touching storage', async () => {
  const accesses = [];
  const api = createDoomsdaySecretApi({
    store: makeStore({ onAccess: evt => accesses.push(evt) }),
    now: () => ONE_MS_BEFORE_MS,
  });

  const ids = [...Object.keys(ASSET_MAP), 'unknown', 'front', 'cap', 'secret', 'v1?unlock=true', 's1?raw=1'];
  for (const id of ids) {
    const getRes = await call(api, `/asset/${id}`, { method: 'GET', headers: { range: 'bytes=0-3' } });
    assert.equal(getRes.statusCode, 403, `GET /asset/${id}`);
    assert.deepEqual(getRes.body, { ok: false, error: 'locked' });
    assert.equal(getRes.headers['Content-Type'], undefined);
    assert.equal(getRes.headers['Content-Length'], undefined);
    assert.equal(getRes.headers['Cache-Control'], 'private, no-store, max-age=0');

    const headRes = await call(api, `/asset/${id}`, { method: 'HEAD' });
    assert.equal(headRes.statusCode, 403, `HEAD /asset/${id}`);
    assert.equal(headRes.body, null);
  }
  assert.deepEqual(accesses, []);
});

test('POST /reveal succeeds at and after 14:00 PHT and returns 503 when reveal doc is absent', async () => {
  const api = createDoomsdaySecretApi({ store: makeStore(), now: () => RELEASE_MS });
  const res = await call(api, '/reveal', {
    method: 'POST',
    headers: { origin: ORIGIN, 'sec-fetch-site': 'same-origin' },
  });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.phase, 'ready');
  assert.deepEqual(res.body.reveal, SYNTHETIC_REVEAL);
  assert.equal(res.headers['Cache-Control'], 'private, no-store, max-age=0');

  const afterDateApi = createDoomsdaySecretApi({ store: makeStore(), now: () => AFTER_MS });
  const later = await call(afterDateApi, '/reveal', {
    method: 'POST',
    headers: { origin: ORIGIN },
  });
  assert.equal(later.statusCode, 200);

  const missingApi = createDoomsdaySecretApi({ store: makeStore({ reveal: null }), now: () => MOVIE_MS });
  const missing = await call(missingApi, '/reveal', {
    method: 'POST',
    headers: { origin: ORIGIN },
  });
  assert.equal(missing.statusCode, 503);
  assert.equal(missing.body.error, 'unavailable');
});

test('assets support GET, HEAD, valid/invalid Range, and 404 for unknown IDs after release', async () => {
  const api = createDoomsdaySecretApi({ store: makeStore(), now: () => RELEASE_MS });

  // GET full file (including s1, s2, m1)
  const v1 = await call(api, '/asset/v1');
  assert.equal(v1.statusCode, 200);
  assert.equal(v1.headers['Content-Type'], 'image/jpeg');
  assert.equal(v1.headers['Accept-Ranges'], 'bytes');
  assert.equal(v1.headers['Content-Length'], String(SYNTHETIC_FILES['v1.jpg'].length));
  assert.deepEqual(v1.rawBuffer(), SYNTHETIC_FILES['v1.jpg']);

  const s1 = await call(api, '/asset/s1');
  assert.equal(s1.statusCode, 200);
  assert.deepEqual(s1.rawBuffer(), SYNTHETIC_FILES['s1.jpg']);

  const s2 = await call(api, '/asset/s2');
  assert.equal(s2.statusCode, 200);
  assert.deepEqual(s2.rawBuffer(), SYNTHETIC_FILES['s2.jpg']);

  const m1 = await call(api, '/asset/m1');
  assert.equal(m1.statusCode, 200);
  assert.equal(m1.headers['Content-Type'], 'model/gltf-binary');
  assert.deepEqual(m1.rawBuffer(), SYNTHETIC_FILES['m1.glb']);

  // HEAD
  const head = await call(api, '/asset/v1', { method: 'HEAD' });
  assert.equal(head.statusCode, 200);
  assert.equal(head.headers['Content-Length'], String(SYNTHETIC_FILES['v1.jpg'].length));
  assert.equal(head.rawBuffer().length, 0);

  // Valid byte range
  const rangeOk = await call(api, '/asset/v1', { headers: { range: 'bytes=2-5' } });
  assert.equal(rangeOk.statusCode, 206);
  assert.equal(rangeOk.headers['Content-Range'], `bytes 2-5/${SYNTHETIC_FILES['v1.jpg'].length}`);
  assert.equal(rangeOk.headers['Content-Length'], '4');
  assert.deepEqual(rangeOk.rawBuffer(), Buffer.from('2345'));

  // Invalid byte range
  const rangeBad = await call(api, '/asset/v1', { headers: { range: 'bytes=999-1000' } });
  assert.equal(rangeBad.statusCode, 416);
  assert.equal(rangeBad.headers['Content-Range'], `bytes */${SYNTHETIC_FILES['v1.jpg'].length}`);

  // Unknown opaque ID
  const unknown = await call(api, '/asset/nope');
  assert.equal(unknown.statusCode, 404);

  // Method check
  const postAsset = await call(api, '/asset/v1', { method: 'POST' });
  assert.equal(postAsset.statusCode, 405);
  assert.equal(postAsset.headers.Allow, 'GET, HEAD');
});
