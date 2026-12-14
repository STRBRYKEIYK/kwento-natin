import { createHash, randomBytes, timingSafeEqual, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

export const CARE_PACKAGE_PATH = '/date/api/care-package';
const DEVICE_SESSION_MS = 90 * 24 * 60 * 60 * 1000; // 90 days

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

export function hashIp(ip) {
  const normalized = String(ip || '').trim().toLowerCase();
  if (!normalized) return '';
  return digest(normalized);
}

export function extractClientIp(req) {
  const fastly = req.headers?.['fastly-client-ip'];
  if (typeof fastly === 'string' && fastly.trim()) return fastly.trim();
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const raw = req.ip || req.socket?.remoteAddress || '';
  return String(raw).trim();
}

function deviceCookieValue(req) {
  const parts = String(req.headers?.cookie || '')
    .split(';')
    .map((s) => s.trim());
  const match = parts.find((s) => s.startsWith('__session='));
  const value = match ? match.slice('__session='.length) : '';
  return /^[a-zA-Z0-9_-]{43}$/.test(value) ? value : null;
}

function deviceCookieHeader(value, maxAgeSeconds) {
  return `__session=${value}; Path=${CARE_PACKAGE_PATH}; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=Strict`;
}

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

function cleanMultilineText(value, maxLen, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const normalized = value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '')
    .trim();
  return normalized ? normalized.slice(0, maxLen) : fallback;
}

export function validateTrackingUrl(raw) {
  if (raw === null || raw === '') return null;
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.length > 500) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function normalizeTrackingLinks(rawLinks, fallbackUrl = null, fallbackLabel = '') {
  if (Array.isArray(rawLinks)) {
    const out = [];
    for (const entry of rawLinks.slice(0, 10)) {
      if (!entry || typeof entry !== 'object') continue;
      const rawUrl = typeof entry.url === 'string' ? entry.url.trim() : '';
      const rawLabel = cleanText(entry.label, 80, '');
      if (!rawUrl && !rawLabel) continue;
      if (!rawUrl) return { error: 'invalid_tracking_url' };
      const validated = validateTrackingUrl(rawUrl);
      if (!validated) return { error: 'invalid_tracking_url' };
      out.push({ url: validated, label: rawLabel });
    }
    return { links: out };
  }
  if (fallbackUrl !== undefined && fallbackUrl !== null && String(fallbackUrl).trim() !== '') {
    const validated = validateTrackingUrl(fallbackUrl);
    if (!validated) return { error: 'invalid_tracking_url' };
    return { links: [{ url: validated, label: cleanText(fallbackLabel, 80, '') }] };
  }
  return { links: [] };
}

export function parseContentsList(contents, contentsText) {
  if (Array.isArray(contents)) {
    return contents.map((item) => cleanText(item, 180, '')).filter(Boolean).slice(0, 24);
  }
  if (typeof contentsText === 'string') {
    return contentsText
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((line) => line.replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, ''))
      .map((line) => cleanText(line, 180, ''))
      .filter(Boolean)
      .slice(0, 24);
  }
  return undefined;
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

function normalizeStoredReveal(existing) {
  const doc = existing && typeof existing === 'object' ? existing : {};
  const linkCheck = normalizeTrackingLinks(
    Array.isArray(doc.trackingLinks) ? doc.trackingLinks : undefined,
    doc.trackingUrl,
    doc.trackingLabel
  );
  const links = linkCheck.links || [];
  return {
    title: cleanText(doc.title, 120, 'A Special Delivery Is On Its Way'),
    message: cleanMultilineText(doc.message || doc.story || '', 4000, ''),
    story: cleanMultilineText(doc.story || doc.message || '', 4000, ''),
    trackingLinks: links,
    trackingUrl: links[0]?.url || null,
    trackingLabel: links[0]?.label || '',
    contents: Array.isArray(doc.contents) ? doc.contents : [],
    photos: Array.isArray(doc.photos) ? doc.photos : [],
  };
}

function buildPublicView(record, nowMs, access = { canManage: false }, reveal = null, ownerDraft = null) {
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
    canManage: Boolean(access?.canManage),
  };
  if (access?.canManage) {
    view.deviceAuthorized = Boolean(access.deviceAuthorized);
    view.ipAuthorized = Boolean(access.ipAuthorized);
    view.hasOwnerConfig = Boolean(record?.salt && /^[a-f0-9]{64}$/.test(record?.codeHash || ''));
    if (ownerDraft) {
      view.ownerDraft = ownerDraft;
    }
  }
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

  async function checkOwnerAccess(req, record, nowMs) {
    const clientIp = extractClientIp(req);
    const clientIpHash = hashIp(clientIp);
    const allowedIps = Array.isArray(record?.allowedIpHashes) ? record.allowedIpHashes : [];
    const ipAuthorized = Boolean(clientIpHash && allowedIps.includes(clientIpHash));

    let deviceAuthorized = false;
    const token = deviceCookieValue(req);
    if (token && store.readDevice) {
      const device = await store.readDevice(digest(token));
      const expectedVersion = Number(record?.deviceVersion || 1);
      if (
        device &&
        Number.isFinite(device.expiresAt) &&
        device.expiresAt > nowMs &&
        Number(device.version || 1) === expectedVersion
      ) {
        deviceAuthorized = true;
      }
    }

    return {
      canManage: deviceAuthorized || ipAuthorized,
      deviceAuthorized,
      ipAuthorized,
      clientIpHash,
    };
  }

  function hasAccessRestrictions(record) {
    const hasIps = Array.isArray(record?.allowedIpHashes) && record.allowedIpHashes.length > 0;
    return Boolean(hasIps || record?.requireDeviceOrIp === true);
  }

  return async function carePackageApi(req, res) {
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('Vary', 'Cookie, Origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');

    const url = new URL(req.originalUrl || req.url || '/', 'https://chica.keicodes.dev');
    const path = url.pathname;
    const sendError = (status, error, extra = {}) => res.status(status).json({ ok: false, error, ...extra });

    try {
      const isMysteryGet = path === `${CARE_PACKAGE_PATH}/mystery`;
      const isEnroll = path === `${CARE_PACKAGE_PATH}/admin/enroll`;
      const isLogoutDevice = path === `${CARE_PACKAGE_PATH}/admin/logout-device`;
      const isTrustIp = path === `${CARE_PACKAGE_PATH}/admin/trust-ip`;
      const isSchedule = path === `${CARE_PACKAGE_PATH}/admin/schedule`;
      const isDraft = path === `${CARE_PACKAGE_PATH}/admin/draft`;
      const isRevealContent = path === `${CARE_PACKAGE_PATH}/admin/reveal-content`;
      const isRelease = path === `${CARE_PACKAGE_PATH}/admin/release`;
      const isSeal = path === `${CARE_PACKAGE_PATH}/admin/seal`;
      const imageMatch = new RegExp(
        `^${CARE_PACKAGE_PATH}/reveal-image/([a-z0-9_-]{1,40}\\.(?:jpg|jpeg|png|webp))$`,
        'i'
      ).exec(path);

      if (
        !isMysteryGet &&
        !isEnroll &&
        !isLogoutDevice &&
        !isTrustIp &&
        !isSchedule &&
        !isDraft &&
        !isRevealContent &&
        !isRelease &&
        !isSeal &&
        !imageMatch
      ) {
        return sendError(404, 'not_found');
      }

      const isPost = isEnroll || isLogoutDevice || isTrustIp || isSchedule || isDraft || isRevealContent || isRelease || isSeal;
      if (req.method !== (isPost ? 'POST' : 'GET')) {
        res.setHeader('Allow', isPost ? 'POST' : 'GET');
        return sendError(405, 'method_not_allowed');
      }

      const nowMs = now();
      const record = (await store.readState()) || {};

      if (isMysteryGet) {
        const access = await checkOwnerAccess(req, record, nowMs);
        const state = deriveMysteryState(record, nowMs);
        const storedReveal = state === 'RELEASED' || access.canManage ? await store.readRevealContent() : null;
        const reveal = state === 'RELEASED' ? storedReveal : null;
        const ownerDraft = access.canManage ? normalizeStoredReveal(storedReveal) : null;
        return res.status(200).json(buildPublicView(record, nowMs, access, reveal, ownerDraft));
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

      // Origin & CSRF guard for all POST admin actions
      const origin = req.headers?.origin;
      if (!origin || !allowedOrigins.has(origin) || req.headers?.['sec-fetch-site'] === 'cross-site') {
        return sendError(403, 'origin');
      }

      const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
      const clientKey = digest(extractClientIp(req) || 'unknown');

      if (isLogoutDevice) {
        const token = deviceCookieValue(req);
        if (token && store.deleteDevice) {
          await store.deleteDevice(digest(token));
        }
        res.setHeader('Set-Cookie', deviceCookieHeader('', 0));
        const access = await checkOwnerAccess({ ...req, headers: { ...req.headers, cookie: '' } }, record, nowMs);
        const state = deriveMysteryState(record, nowMs);
        const storedReveal = state === 'RELEASED' || access.canManage ? await store.readRevealContent() : null;
        const reveal = state === 'RELEASED' ? storedReveal : null;
        const ownerDraft = access.canManage ? normalizeStoredReveal(storedReveal) : null;
        return res.status(200).json(buildPublicView(record, nowMs, access, reveal, ownerDraft));
      }

      if (isEnroll) {
        const enrollToken = body.token;
        if (typeof enrollToken !== 'string' || enrollToken.length < 16 || enrollToken.length > 128) {
          return sendError(401, 'invalid_token');
        }
        if (!(await store.takeAttempt(clientKey, nowMs))) {
          res.setHeader('Retry-After', '900');
          return sendError(429, 'retry_later');
        }
        const consumed = store.consumeEnrollToken
          ? await store.consumeEnrollToken(digest(enrollToken), nowMs)
          : null;
        if (!consumed) {
          return sendError(401, 'invalid_token');
        }

        const deviceToken = randomBytes(32).toString('base64url');
        const version = Number(record?.deviceVersion || 1);
        await store.putDevice(digest(deviceToken), {
          createdAt: nowMs,
          expiresAt: nowMs + DEVICE_SESSION_MS,
          version,
          label: cleanText(consumed.label, 80, 'Keith Device'),
        });
        const updated = await store.writeState({
          requireDeviceOrIp: true,
          deviceVersion: version,
          updatedAt: new Date(nowMs).toISOString(),
        });
        res.setHeader('Set-Cookie', deviceCookieHeader(deviceToken, DEVICE_SESSION_MS / 1000));
        const state = deriveMysteryState(updated, nowMs);
        const storedReveal = await store.readRevealContent();
        const reveal = state === 'RELEASED' ? storedReveal : null;
        const ownerDraft = normalizeStoredReveal(storedReveal);
        return res.status(200).json(
          buildPublicView(
            updated,
            nowMs,
            { canManage: true, deviceAuthorized: true, ipAuthorized: false },
            reveal,
            ownerDraft
          )
        );
      }

      // Schedule, Release, Seal, Trust IP: check device/IP access if restricted + passphrase
      const access = await checkOwnerAccess(req, record, nowMs);
      if (hasAccessRestrictions(record) && !access.canManage) {
        return sendError(403, 'device_not_authorized');
      }

      const passphrase = body.passphrase;
      if (typeof passphrase !== 'string' || passphrase.length < 8 || passphrase.length > 128) {
        return sendError(401, 'unauthorized');
      }

      if (!(await store.takeAttempt(clientKey, nowMs))) {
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

      if (isTrustIp) {
        if (!access.clientIpHash) {
          return sendError(400, 'missing_ip');
        }
        const existing = Array.isArray(record.allowedIpHashes) ? record.allowedIpHashes : [];
        const nextIps = [...new Set([...existing, access.clientIpHash])].slice(-10);
        const updated = await store.writeState({
          allowedIpHashes: nextIps,
          requireDeviceOrIp: true,
          updatedAt: nowIso,
        });
        const state = deriveMysteryState(updated, nowMs);
        const storedReveal = await store.readRevealContent();
        const reveal = state === 'RELEASED' ? storedReveal : null;
        const ownerDraft = normalizeStoredReveal(storedReveal);
        return res.status(200).json(
          buildPublicView(
            updated,
            nowMs,
            { ...access, canManage: true, ipAuthorized: true },
            reveal,
            ownerDraft
          )
        );
      }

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
        const storedReveal = await store.readRevealContent();
        const reveal = state === 'RELEASED' ? storedReveal : null;
        const ownerDraft = normalizeStoredReveal(storedReveal);
        return res.status(200).json(buildPublicView(updated, nowMs, access, reveal, ownerDraft));
      }

      async function mergeAndSaveRevealPayload(bodyPayload) {
        const next = normalizeStoredReveal(await store.readRevealContent());

        if (bodyPayload.revealTitle !== undefined) {
          next.title = cleanText(bodyPayload.revealTitle, 120, 'A Special Delivery Is On Its Way');
        }
        if (bodyPayload.revealMessage !== undefined) {
          const cleanedMsg = cleanMultilineText(bodyPayload.revealMessage, 4000, '');
          next.message = cleanedMsg;
          next.story = cleanedMsg;
        }
        if (
          bodyPayload.trackingLinks !== undefined ||
          bodyPayload.trackingUrl !== undefined ||
          bodyPayload.trackingLabel !== undefined
        ) {
          const linkResult = normalizeTrackingLinks(
            bodyPayload.trackingLinks !== undefined ? bodyPayload.trackingLinks : undefined,
            bodyPayload.trackingUrl !== undefined ? bodyPayload.trackingUrl : next.trackingUrl,
            bodyPayload.trackingLabel !== undefined ? bodyPayload.trackingLabel : next.trackingLabel
          );
          if (linkResult.error) return { error: linkResult.error };
          next.trackingLinks = linkResult.links;
          next.trackingUrl = linkResult.links[0]?.url || null;
          next.trackingLabel = linkResult.links[0]?.label || '';
        }
        const parsedContents = parseContentsList(bodyPayload.contents, bodyPayload.contentsText);
        if (parsedContents !== undefined) {
          next.contents = parsedContents;
        }
        await store.writeRevealContent(next);
        return { reveal: next };
      }

      if (isDraft) {
        const draft = normalizeStoredReveal(await store.readRevealContent());
        return res.status(200).json({
          ok: true,
          targetAt: record.targetAt || null,
          publicMessage: cleanText(record.publicMessage, 280, DEFAULT_PUBLIC_RECORD.publicMessage),
          draft,
        });
      }

      if (isRevealContent) {
        const saved = await mergeAndSaveRevealPayload(body);
        if (saved.error) return sendError(400, saved.error);
        const state = deriveMysteryState(record, nowMs);
        const view = buildPublicView(
          record,
          nowMs,
          access,
          state === 'RELEASED' ? saved.reveal : null,
          saved.reveal
        );
        view.hasRevealPayload = true;
        view.draft = saved.reveal;
        return res.status(200).json(view);
      }

      if (isRelease) {
        if (!record.targetAt || !Number.isFinite(Date.parse(record.targetAt)) || nowMs < Date.parse(record.targetAt)) {
          return sendError(409, 'too_early', {
            serverNow: nowIso,
            targetAt: record.targetAt || null,
          });
        }
        const hasInlineReveal =
          body.revealTitle !== undefined ||
          body.revealMessage !== undefined ||
          body.trackingUrl !== undefined ||
          body.trackingLabel !== undefined ||
          body.trackingLinks !== undefined ||
          body.contents !== undefined ||
          body.contentsText !== undefined;
        let reveal;
        if (hasInlineReveal) {
          const saved = await mergeAndSaveRevealPayload(body);
          if (saved.error) return sendError(400, saved.error);
          reveal = saved.reveal;
        } else {
          reveal = normalizeStoredReveal(await store.readRevealContent());
        }
        const updated = await store.writeState({
          released: true,
          releasedAt: nowIso,
          archived: false,
          updatedAt: nowIso,
        });
        return res.status(200).json(buildPublicView(updated, nowMs, access, reveal, reveal));
      }

      if (isSeal) {
        const updated = await store.writeState({
          released: false,
          releasedAt: null,
          archived: Boolean(body.archived),
          updatedAt: nowIso,
        });
        const ownerDraft = normalizeStoredReveal(await store.readRevealContent());
        return res.status(200).json(buildPublicView(updated, nowMs, access, null, ownerDraft));
      }

      return sendError(404, 'not_found');
    } catch (error) {
      reportError(error);
      return sendError(503, 'unavailable');
    }
  };
}
