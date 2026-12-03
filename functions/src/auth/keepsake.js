import { createHash, randomBytes, timingSafeEqual, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
export const KEEPSAKE_PATH = '/date/api/keepsake/angkutob';
const SESSION_MS = 12 * 60 * 60 * 1000;
const ORIGINS = new Set(['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app', 'https://chica-keicodes-dev.firebaseapp.com']);
const digest = value => createHash('sha256').update(value).digest('hex');
const cookieValue = (req) => {
  const cookie = String(req.headers?.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith('__session='));
  const value = cookie?.slice('__session='.length) || '';
  return /^[a-zA-Z0-9_-]{43}$/.test(value) ? value : null;
};
const cookie = (value, seconds) => `__session=${value}; Path=${KEEPSAKE_PATH}; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Strict`;

export async function hashKeepsakeCode(code, salt) {
  return Buffer.from(await scrypt(code, salt, 32, { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 })).toString('hex');
}

export function createKeepsakeApi({ store, now = Date.now, allowedOrigins = ORIGINS, reportError = () => {} }) {
  // The instance has bounded concurrency; keep expensive password hashing serial to bound memory.
  let hashing = Promise.resolve();
  const verify = (code, config) => {
    const next = hashing.then(async () => {
      const actual = Buffer.from(await hashKeepsakeCode(code, config.salt), 'hex');
      const expected = Buffer.from(config.codeHash, 'hex');
      return actual.length === expected.length && timingSafeEqual(actual, expected);
    });
    hashing = next.catch(() => {});
    return next;
  };

  return async function keepsakeApi(req, res) {
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('Vary', 'Cookie, Origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    const url = new URL(req.originalUrl || req.url || '/', 'https://chica.keicodes.dev');
    const path = url.pathname;
    const sendError = (status, error) => res.status(status).json({ error });
    try {
      if (![KEEPSAKE_PATH, `${KEEPSAKE_PATH}/session`, `${KEEPSAKE_PATH}/lock`].includes(path) && !new RegExp(`^${KEEPSAKE_PATH}/image/image[123]$`).test(path)) return sendError(404, 'not_found');
      const post = path.endsWith('/session') || path.endsWith('/lock');
      if (req.method !== (post ? 'POST' : 'GET')) { res.setHeader('Allow', post ? 'POST' : 'GET'); return sendError(405, 'method'); }
      if (post && (!allowedOrigins.has(req.headers?.origin) || req.headers?.['sec-fetch-site'] === 'cross-site')) return sendError(403, 'origin');
      if (path.endsWith('/lock')) {
        const token = cookieValue(req);
        if (token) await store.deleteSession(digest(token));
        res.setHeader('Set-Cookie', cookie('', 0));
        return res.status(200).json({ ok: true });
      }
      if (path.endsWith('/session')) {
        const code = req.body?.code;
        if (typeof code !== 'string' || code.length < 12 || code.length > 128) return sendError(401, 'locked');
        const client = digest(String(req.ip || req.socket?.remoteAddress || 'unknown'));
        if (!await store.takeAttempt(client, now())) { res.setHeader('Retry-After', '900'); return sendError(429, 'retry_later'); }
        const config = await store.readConfig();
        if (!config?.salt || !/^[a-f0-9]{64}$/.test(config.codeHash || '')) return sendError(503, 'unavailable');
        if (!await verify(code, config)) return sendError(401, 'locked');
        const token = randomBytes(32).toString('base64url');
        await store.putSession(digest(token), { expiresAt: now() + SESSION_MS, version: config.version });
        res.setHeader('Set-Cookie', cookie(token, SESSION_MS / 1000));
        return res.status(200).json({ ok: true });
      }
      const token = cookieValue(req);
      if (!token) return sendError(401, 'locked');
      const session = await store.readSession(digest(token));
      if (!session || session.expiresAt <= now()) return sendError(401, 'locked');
      const config = await store.readConfig();
      if (!config || session.version !== config.version) return sendError(401, 'locked');
      res.setHeader('X-Keepsake-Expires', String(session.expiresAt));
      if (path === KEEPSAKE_PATH) {
        const content = await store.readContent();
        if (!content) return sendError(503, 'unavailable');
        return res.status(200).json(content);
      }
      const bytes = await store.readImage(path.split('/').pop());
      if (!bytes) return sendError(404, 'not_found');
      res.setHeader('Content-Type', 'image/png');
      return res.status(200).send(bytes);
    } catch (error) {
      reportError(error);
      return sendError(503, 'unavailable');
    }
  };
}
