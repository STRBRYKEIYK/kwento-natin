import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKeepsakeApi, hashKeepsakeCode, KEEPSAKE_PATH as BASE } from '../src/auth/keepsake.js';

const code = 'test-only-unlock-code-39108';
const config = { salt: 'test-salt-only', codeHash: await hashKeepsakeCode(code, 'test-salt-only'), version: 'v1' };
function fixture() {
  let time = 1000, count = 0, reads = 0;
  const sessions = new Map();
  const store = {
    readConfig: async () => config,
    readContent: async () => { reads++; return { title: 'Private fixture', letters: ['Complete private fixture'] }; },
    readImage: async () => { reads++; return Buffer.from('private-image-fixture'); },
    putSession: async (id, value) => sessions.set(id, value), readSession: async id => sessions.get(id), deleteSession: async id => sessions.delete(id),
    takeAttempt: async () => ++count <= 12,
  };
  const api = createKeepsakeApi({ store, now: () => time });
  const request = async (suffix = '', options = {}) => {
    const response = { headers: {}, setHeader(key, value) { this.headers[key] = value; }, status(status) { this.statusCode = status; return this; }, json(body) { this.body = body; return this; }, send(body) { this.body = body; return this; } };
    await api({ originalUrl: BASE + suffix, method: options.method || 'GET', headers: { origin: 'https://chica.keicodes.dev', ...options.headers }, body: options.body, ip: '127.0.0.1' }, response);
    return response;
  };
  return { request, store, sessions, reads: () => reads, advance: ms => { time += ms; } };
}
const unlock = async f => {
  const result = await f.request('/session', { method: 'POST', body: { code } });
  assert.equal(result.statusCode, 200);
  assert.match(result.headers['Set-Cookie'], /HttpOnly; Secure; SameSite=Strict/);
  assert.match(result.headers['Set-Cookie'], /Path=\/date\/api\/keepsake\/angkutob/);
  return result.headers['Set-Cookie'].split(';')[0];
};

test('anonymous and forged sessions cannot read content or any screenshot', async () => {
  const f = fixture();
  for (const suffix of ['', '/image/image1', '/image/image2', '/image/image3']) {
    for (const cookie of ['', '__session=' + 'a'.repeat(43)]) {
      const result = await f.request(suffix, { headers: { cookie } });
      assert.equal(result.statusCode, 401);
      assert.match(result.headers['Cache-Control'], /private, no-store/);
      assert.match(result.headers['X-Robots-Tag'], /noindex/);
      assert.doesNotMatch(JSON.stringify(result.body), /fixture/);
    }
  }
  assert.equal(f.reads(), 0);
});
test('only the correct code unlocks complete runtime content and protected image bytes', async () => {
  const f = fixture();
  for (const bad of [null, {}, 42, 'short', 'incorrect-long-private-code']) assert.equal((await f.request('/session', { method: 'POST', body: { code: bad } })).statusCode, 401);
  const cookie = await unlock(f);
  assert.equal((await f.request('', { headers: { cookie } })).body.letters[0], 'Complete private fixture');
  const image = await f.request('/image/image1', { headers: { cookie } });
  assert.equal(image.statusCode, 200); assert.equal(image.headers['Content-Type'], 'image/png');
  assert.equal(image.body.toString(), 'private-image-fixture');
});
test('expired, revoked and rotated sessions fail closed', async () => {
  const f = fixture();
  const cookie = await unlock(f);
  f.advance(12 * 3600000);
  assert.equal((await f.request('', { headers: { cookie } })).statusCode, 401);
  const current = await unlock(f);
  for (const value of f.sessions.values()) value.version = 'revoked';
  assert.equal((await f.request('/image/image1', { headers: { cookie: current } })).statusCode, 401);
});
test('logout revokes the server session and clears the scoped cookie', async () => {
  const f = fixture(), cookie = await unlock(f);
  const result = await f.request('/lock', { method: 'POST', headers: { cookie } });
  assert.equal(result.statusCode, 200); assert.match(result.headers['Set-Cookie'], /Max-Age=0/);
  assert.equal((await f.request('', { headers: { cookie } })).statusCode, 401);
  assert.equal((await f.request('/image/image1', { headers: { cookie } })).statusCode, 401);
});
test('cross-origin writes, wrong methods and arbitrary image paths are rejected', async () => {
  const f = fixture();
  for (const origin of ['https://evil.example', undefined, 'null']) assert.equal((await f.request('/session', { method: 'POST', body: { code }, headers: { origin } })).statusCode, 403);
  assert.equal((await f.request('/lock', { method: 'POST', headers: { 'sec-fetch-site': 'cross-site' } })).statusCode, 403);
  assert.equal((await f.request('/session')).statusCode, 405);
  for (const path of ['/image/image4', '/image/secret', '/content', '/anything']) assert.equal((await f.request(path)).statusCode, 404);
});
test('guess attempts are throttled and storage failure never exposes content', async () => {
  const f = fixture();
  for (let i = 0; i < 12; i++) await f.request('/session', { method: 'POST', body: { code: 'incorrect-long-private-code' } });
  const throttled = await f.request('/session', { method: 'POST', body: { code } });
  assert.equal(throttled.statusCode, 429); assert.equal(throttled.headers['Retry-After'], '900');
  const g = fixture(), cookie = await unlock(g);
  g.store.readContent = async () => { throw new Error('confidential error details'); };
  const failure = await g.request('', { headers: { cookie } });
  assert.equal(failure.statusCode, 503); assert.deepEqual(failure.body, { error: 'unavailable' });
});
