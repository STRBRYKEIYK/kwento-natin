import { createHash, timingSafeEqual, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

export const CARE_PACKAGE_PATH = '/date/api/care-package';

const DEFAULT_PUBLIC_RECORD = {
  id: 'mystery-09',
  title: 'Special Delivery No. ???',
  targetAt: null,
  publicMessage: 'Our next comeback is being prepared.',
  updatedAt: null,
};

const ORIGINS = new Set([
  'https://chica.keicodes.dev',
  'https://chica-keicodes-dev.web.app',
  'https://chica-keicodes-dev.firebaseapp.com',
]);

const digest = (value) => createHash('sha256').update(value).digest('hex');

export async function hashOwnerPassphrase(passphrase, salt) {
  return Buffer.from(
    await scrypt(passphrase, salt, 32, { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 })
  ).toString('hex');
}

function cleanText(value, maxLen, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

const ISO_WITH_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

export function validateTargetAt(raw) {
  if (raw === null || raw === '') return null;
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!ISO_WITH_OFFSET.test(trimmed)) return undefined;
  const ms = Date.parse(trimmed);
  if (!Number.isFinite(ms)) return undefined;
  return trimmed;
}

export function deriveMysteryState(record, nowMs) {
  if (!record || !record.targetAt) return 'UNSCHEDULED';
  const targetMs = Date.parse(record.targetAt);
  if (!Number.isFinite(targetMs)) return 'UNSCHEDULED';
  if (record.archived === true) return 'ARCHIVED';
  if (nowMs < targetMs) return 'COUNTING_DOWN';
  if (record.released === true) return 'RELEASED';
  return 'AWAITING_CHICO';
}

function buildPublicView(record, nowMs, reveal = null) {
  const state = deriveMysteryState(record, nowMs);
  const view = {
    ok: true,
    id: cleanText(record?.id, 60, DEFAULT_PUBLIC_RECORD.id),
    title: cleanText(record?.title, 120, DEFAULT_PUBLIC_RECORD.title),
    targetAt: record?.targetAt || null,
    state,
    publicMessage: cleanText(record?.publicMessage, 280, DEFAULT_PUBLIC_RECORD.publicMessage),
    updatedAt: record?.updatedAt || null,
    serverNow: new Date(nowMs).toISOString(),
    hasOwnerConfig: Boolean(record?.salt && /^[a-f0-9]{64}$/.test(record?.codeHash || '')),
  };
  if (state === 'RELEASED') {
    view.releasedAt = record?.releasedAt || null;
    view.reveal = reveal || {
      title: 'Sabay Nating Binuksan',
      story: 'Ready na ang bagong alaala para idagdag ni Chico.',
      contents: [],
      photos: [],
    };
  }
  return view;
}

export function createCarePackageApi({
  store,
  now = Date.now,
  allowedOrigins = ORIGINS,
  reportError = () => {},
}) {
  // Bound scrypt memory usage under concurrent requests.
  let hashing = Promise.resolve();
  const verifyPassphrase = (passphrase, record) => {
    const next = hashing.then(async () => {
      const actual = Buffer.from(await hashOwnerPassphrase(passphrase, record.salt), 'hex');
      const expected = Buffer.from(record.codeHash, 'hex');
      return actual.length === expected.length && timingSafeEqual(actual, expected);
    });
    hashing = next.catch(() => {});
    return next;
  };

  return async function carePackageApi(req, res) {
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('Vary', 'Origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');

    const url = new URL(req.originalUrl || req.url || '/', 'https://chica.keicodes.dev');
    const path = url.pathname;
    const sendError = (status, error, extra = {}) => res.status(status).json({ ok: false, error, ...extra });

    try {
      const isMysteryGet = path === `${CARE_PACKAGE_PATH}/mystery`;
      const isSchedule = path === `${CARE_PACKAGE_PATH}/admin/schedule`;
      const isRelease = path === `${CARE_PACKAGE_PATH}/admin/release`;
      const isSeal = path === `${CARE_PACKAGE_PATH}/admin/seal`;
      const imageMatch = new RegExp(`^${CARE_PACKAGE_PATH}/reveal-image/([a-z0-9_-]{1,40}\\.(?:jpg|jpeg|png|webp))$`, 'i').exec(path);

      if (!isMysteryGet && !isSchedule && !isRelease && !isSeal && !imageMatch) {
        return sendError(404, 'not_found');
      }

      const isPost = isSchedule || isRelease || isSeal;
      if (req.method !== (isPost ? 'POST' : 'GET')) {
        res.setHeader('Allow', isPost ? 'POST' : 'GET');
        return sendError(405, 'method_not_allowed');
      }

      const nowMs = now();
      const record = (await store.readState()) || {};

      if (isMysteryGet) {
        const state = deriveMysteryState(record, nowMs);
        const reveal = state === 'RELEASED' ? await store.readRevealContent() : null;
        return res.status(200).json(buildPublicView(record, nowMs, reveal));
      }

      if (imageMatch) {
        const state = deriveMysteryState(record, nowMs);
        if (state !== 'RELEASED') {
          return sendError(403, 'sealed');
        }
        const fileName = imageMatch[1];
        const bytes = store.readRevealImage ? await store.readRevealImage(fileName) : null;
        if (!bytes) return sendError(404, 'not_found');
        const ext = fileName.split('.').pop().toLowerCase();
        const type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
        res.setHeader('Content-Type', type);
        return res.status(200).send(bytes);
      }

      // Owner mutation endpoints: origin check, rate limit, scrypt verification.
      const origin = req.headers?.origin;
      if (!origin || !allowedOrigins.has(origin) || req.headers?.['sec-fetch-site'] === 'cross-site') {
        return sendError(403, 'origin');
      }

      const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
      const passphrase = body.passphrase;
      if (typeof passphrase !== 'string' || passphrase.length < 8 || passphrase.length > 128) {
        return sendError(401, 'unauthorized');
      }

      const client = digest(String(req.ip || req.socket?.remoteAddress || 'unknown'));
      if (!(await store.takeAttempt(client, nowMs))) {
        res.setHeader('Retry-After', '900');
        return sendError(429, 'retry_later');
      }

      if (!record?.salt || !/^[a-f0-9]{64}$/.test(record?.codeHash || '')) {
        return sendError(503, 'owner_not_configured');
      }

      if (!(await verifyPassphrase(passphrase, record))) {
        return sendError(401, 'unauthorized');
      }

      const nowIso = new Date(nowMs).toISOString();

      if (isSchedule) {
        const parsedTarget = validateTargetAt(body.targetAt);
        if (parsedTarget === undefined) {
          return sendError(400, 'invalid_target_at');
        }
        const targetMs = parsedTarget ? Date.parse(parsedTarget) : null;
        const patch = {
          id: cleanText(body.id, 60, record.id || DEFAULT_PUBLIC_RECORD.id),
          title: cleanText(body.title, 120, record.title || DEFAULT_PUBLIC_RECORD.title),
          targetAt: parsedTarget,
          publicMessage:
            body.publicMessage !== undefined
              ? cleanText(
                  body.publicMessage,
                  280,
                  parsedTarget ? 'Come back here with Chicooo when it’s time.' : DEFAULT_PUBLIC_RECORD.publicMessage
                )
              : record.publicMessage ||
                (parsedTarget ? 'Come back here with Chicooo when it’s time.' : DEFAULT_PUBLIC_RECORD.publicMessage),
          released: targetMs !== null && nowMs >= targetMs ? Boolean(record.released) : false,
          archived: false,
          updatedAt: nowIso,
        };
        if (parsedTarget === null || (targetMs !== null && nowMs < targetMs)) {
          patch.releasedAt = null;
        }
        const updated = await store.writeState(patch);
        const state = deriveMysteryState(updated, nowMs);
        const reveal = state === 'RELEASED' ? await store.readRevealContent() : null;
        return res.status(200).json(buildPublicView(updated, nowMs, reveal));
      }

      if (isRelease) {
        if (!record.targetAt || !Number.isFinite(Date.parse(record.targetAt)) || nowMs < Date.parse(record.targetAt)) {
          return sendError(409, 'too_early', {
            serverNow: nowIso,
            targetAt: record.targetAt || null,
          });
        }
        const updated = await store.writeState({
          released: true,
          releasedAt: nowIso,
          archived: false,
          updatedAt: nowIso,
        });
        const reveal = await store.readRevealContent();
        return res.status(200).json(buildPublicView(updated, nowMs, reveal));
      }

      if (isSeal) {
        const updated = await store.writeState({
          released: false,
          releasedAt: null,
          archived: Boolean(body.archived),
          updatedAt: nowIso,
        });
        return res.status(200).json(buildPublicView(updated, nowMs, null));
      }

      return sendError(404, 'not_found');
    } catch (error) {
      reportError(error);
      return sendError(503, 'unavailable');
    }
  };
}
