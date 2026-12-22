export const SECRET_PATH = '/date/api/doomsday-secret';
export const RELEASE_ISO = '2026-12-23T14:00:00+08:00';
export const RELEASE_MS = Date.parse(RELEASE_ISO);

export const ASSET_MAP = Object.freeze({
  v1: Object.freeze({ storageName: 'v1.jpg', contentType: 'image/jpeg' }),
  v2: Object.freeze({ storageName: 'v2.jpg', contentType: 'image/jpeg' }),
  v3: Object.freeze({ storageName: 'v3.jpg', contentType: 'image/jpeg' }),
  v4: Object.freeze({ storageName: 'v4.jpg', contentType: 'image/jpeg' }),
  s1: Object.freeze({ storageName: 's1.jpg', contentType: 'image/jpeg' }),
  s2: Object.freeze({ storageName: 's2.jpg', contentType: 'image/jpeg' }),
  m1: Object.freeze({ storageName: 'm1.glb', contentType: 'model/gltf-binary' }),
});

const DEFAULT_ALLOWED_ORIGINS = new Set([
  'https://chica.keicodes.dev',
  'https://chica-keicodes-dev.web.app',
  'https://chica-keicodes-dev.firebaseapp.com',
]);

export function currentReleaseState(nowMs) {
  const locked = !Number.isFinite(nowMs) || nowMs < RELEASE_MS;
  return {
    serverNowMs: Number.isFinite(nowMs) ? nowMs : 0,
    unlockAtMs: RELEASE_MS,
    phase: locked ? 'locked' : 'ready',
  };
}

export function releaseAllowed(nowMs) {
  return Number.isFinite(nowMs) && nowMs >= RELEASE_MS;
}

function parseByteRange(headerValue, totalSize) {
  if (typeof headerValue !== 'string' || !headerValue.trim()) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(headerValue.trim());
  if (!match) return { invalid: true };
  const [, startStr, endStr] = match;
  if (!startStr && !endStr) return { invalid: true };
  if (totalSize <= 0) return { invalid: true };

  let start;
  let end;
  if (!startStr) {
    const suffix = Number(endStr);
    if (!Number.isInteger(suffix) || suffix <= 0) return { invalid: true };
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  } else {
    start = Number(startStr);
    end = endStr ? Number(endStr) : totalSize - 1;
    if (!Number.isInteger(start) || !Number.isInteger(end)) return { invalid: true };
    if (start < 0 || start >= totalSize || end < start) return { invalid: true };
    end = Math.min(end, totalSize - 1);
  }
  return { start, end, length: end - start + 1 };
}

function setSecurityHeaders(res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
}

export function createDoomsdaySecretApi({
  store,
  now = Date.now,
  allowedOrigins = DEFAULT_ALLOWED_ORIGINS,
  reportError = () => {},
} = {}) {
  return async function doomsdaySecretApi(req, res) {
    setSecurityHeaders(res);
    const url = new URL(req.originalUrl || req.url || '/', 'https://chica.keicodes.dev');
    const path = url.pathname;
    const method = String(req.method || 'GET').toUpperCase();
    const nowMs = now();

    const endEmpty = status => {
      if (typeof res.end === 'function') return res.status(status).end();
      return res.status(status).json({ ok: false });
    };

    try {
      if (path === `${SECRET_PATH}/status`) {
        if (method !== 'GET') {
          res.setHeader('Allow', 'GET');
          return res.status(405).json({ ok: false, error: 'method_not_allowed' });
        }
        return res.status(200).json({ ok: true, ...currentReleaseState(nowMs) });
      }

      if (path === `${SECRET_PATH}/reveal`) {
        if (method !== 'POST') {
          res.setHeader('Allow', 'POST');
          return res.status(405).json({ ok: false, error: 'method_not_allowed' });
        }
        const origin = req.headers?.origin;
        if (!origin || !allowedOrigins.has(origin) || req.headers?.['sec-fetch-site'] === 'cross-site') {
          return res.status(403).json({ ok: false, error: 'origin' });
        }
        // Time gate strictly enforced using trusted server clock — ignores client body/query.
        if (!releaseAllowed(nowMs)) {
          return res.status(403).json({ ok: false, error: 'locked', ...currentReleaseState(nowMs) });
        }
        const reveal = store?.readReveal ? await store.readReveal() : null;
        if (!reveal) {
          return res.status(503).json({ ok: false, error: 'unavailable' });
        }
        return res.status(200).json({
          ok: true,
          ...currentReleaseState(nowMs),
          reveal,
        });
      }

      if (path.startsWith(`${SECRET_PATH}/asset/`)) {
        if (method !== 'GET' && method !== 'HEAD') {
          res.setHeader('Allow', 'GET, HEAD');
          return res.status(405).json({ ok: false, error: 'method_not_allowed' });
        }
        // Enforce time gate BEFORE checking allowlist or touching storage so locked
        // responses never reveal which asset IDs exist.
        if (!releaseAllowed(nowMs)) {
          if (method === 'HEAD') return endEmpty(403);
          return res.status(403).json({ ok: false, error: 'locked' });
        }
        const opaqueId = path.slice(`${SECRET_PATH}/asset/`.length);
        const entry = Object.hasOwn(ASSET_MAP, opaqueId) ? ASSET_MAP[opaqueId] : null;
        if (!entry) {
          if (method === 'HEAD') return endEmpty(404);
          return res.status(404).json({ ok: false, error: 'not_found' });
        }
        const meta = store?.readAssetMeta ? await store.readAssetMeta(entry.storageName) : null;
        if (!meta) {
          if (method === 'HEAD') return endEmpty(404);
          return res.status(404).json({ ok: false, error: 'not_found' });
        }

        res.setHeader('Content-Type', entry.contentType);
        res.setHeader('Accept-Ranges', 'bytes');

        if (method === 'HEAD') {
          res.setHeader('Content-Length', String(meta.size));
          return endEmpty(200);
        }

        const rangeHeader = req.headers?.range;
        const parsedRange = parseByteRange(rangeHeader, meta.size);
        if (parsedRange?.invalid) {
          res.setHeader('Content-Range', `bytes */${meta.size}`);
          return endEmpty(416);
        }

        if (parsedRange) {
          res.setHeader('Content-Range', `bytes ${parsedRange.start}-${parsedRange.end}/${meta.size}`);
          res.setHeader('Content-Length', String(parsedRange.length));
          res.status(206);
        } else {
          res.setHeader('Content-Length', String(meta.size));
          res.status(200);
        }

        if (store?.openAssetStream) {
          const stream = store.openAssetStream(entry.storageName, parsedRange || undefined);
          if (!stream) return endEmpty(404);
          return await new Promise(resolve => {
            let settled = false;
            const finish = () => {
              if (!settled) {
                settled = true;
                resolve();
              }
            };
            stream.on('error', err => {
              reportError(err);
              if (!res.headersSent) {
                res.status(503).json({ ok: false, error: 'unavailable' });
              } else if (typeof res.destroy === 'function') {
                res.destroy();
              }
              finish();
            });
            res.on?.('close', finish);
            stream.on('end', finish);
            stream.pipe(res);
          });
        }

        if (store?.readAssetBuffer) {
          const full = await store.readAssetBuffer(entry.storageName);
          if (!full) return res.status(404).json({ ok: false, error: 'not_found' });
          const payload = parsedRange ? full.subarray(parsedRange.start, parsedRange.end + 1) : full;
          return res.send(payload);
        }

        return res.status(503).json({ ok: false, error: 'unavailable' });
      }

      return res.status(404).json({ ok: false, error: 'not_found' });
    } catch (error) {
      reportError(error);
      if (!res.headersSent) {
        return res.status(503).json({ ok: false, error: 'unavailable' });
      }
      return undefined;
    }
  };
}
