import { randomBytes } from 'node:crypto';
import { upsert, dedupe, isCancelled, statusOf } from './shared/dates-core.js';
import { googleCalendarUrl, icsFile, parseMapCoords } from './shared/calendar.js';
import { guessZone } from './shared/data.js';
import { messages } from './shared/date-messages.js';
import { clean, validDate, sanitizePlan, sanitizePlace, manilaToday, jpegBuffer, PLAN_ID, PHOTO_KEY, PLACE_ID } from './validation.js';
import { mediaPath, mediaUrl } from './shared/media.js';

class HttpError extends Error { constructor(status, reason) { super(reason || 'Request failed'); this.status = status; this.reason = reason; } }
const VOUCHERS = { 1: 'ISANG KANTA PARA SAYO', 2: 'ISANG TAWAG MULA SA AKIN', 3: 'ISANG MAHIGPIT NA YAKAP', 4: 'TAKOYAKI O CHEESECAKE', 5: 'ISANG DATE, IKAW ANG BAHALA', 6: 'ISANG SURPRISE', 7: 'UNLIMITED NA I LOVE YOU', 8: 'SURPRISE: AKO. HABAMBUHAY. (NAKUSKOS NA)' };
const MAPS_HOSTS = new Set(['maps.app.goo.gl', 'goo.gl', 'maps.google.com', 'www.google.com', 'google.com', 'www.google.com.ph', 'google.com.ph', 'maps.google.com.ph']);
const MAX_PLACES = 100;

function isAllowedMapsUrl(raw) {
  try {
    const u = new URL(String(raw || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    const host = u.hostname.toLowerCase();
    if (!MAPS_HOSTS.has(host)) return null;
    if ((host === 'www.google.com' || host === 'google.com' || host === 'www.google.com.ph' || host === 'google.com.ph') && !u.pathname.startsWith('/maps')) return null;
    if (host === 'goo.gl' && !u.pathname.startsWith('/maps')) return null;
    return u;
  } catch {
    return null;
  }
}

function normalizePhoton(features) {
  const out = [];
  for (const f of Array.isArray(features) ? features : []) {
    const coords = f?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) continue;
    const lng = Math.round(Number(coords[0]) * 1e6) / 1e6;
    const lat = Math.round(Number(coords[1]) * 1e6) / 1e6;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const p = f.properties || {};
    const name = clean(p.name || p.street || p.locality || p.city || '', 120);
    if (!name) continue;
    const areaParts = [p.district || p.locality, p.city || p.county, p.state].filter(Boolean);
    const dedupArea = [...new Set(areaParts.map(x => clean(String(x), 60)).filter(x => x && x.toLowerCase() !== name.toLowerCase()))];
    const area = dedupArea.slice(0, 2).join(', ');
    const addrParts = [p.housenumber && p.street ? `${p.housenumber} ${p.street}` : p.street, ...dedupArea, p.country].filter(Boolean);
    const address = [...new Set(addrParts.map(x => clean(String(x), 80)).filter(Boolean))].join(', ').slice(0, 220);
    out.push({
      name,
      area,
      address: address || area || name,
      lat,
      lng,
      zone: guessZone(lat, lng, `${name} ${address}`),
      mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`,
    });
  }
  return out;
}

function normalizeNominatim(items) {
  const out = [];
  for (const item of Array.isArray(items) ? items : []) {
    const lat = Math.round(Number(item?.lat) * 1e6) / 1e6;
    const lng = Math.round(Number(item?.lon) * 1e6) / 1e6;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const display = clean(item.display_name || '', 220);
    const name = clean(item.name || display.split(',')[0] || '', 120);
    if (!name) continue;
    const a = item.address || {};
    const areaParts = [a.suburb || a.neighbourhood || a.village, a.city || a.town || a.municipality, a.state || a.province].filter(Boolean);
    const area = [...new Set(areaParts.map(x => clean(String(x), 60)).filter(x => x && x.toLowerCase() !== name.toLowerCase()))].slice(0, 2).join(', ');
    out.push({
      name,
      area,
      address: display || area || name,
      lat,
      lng,
      zone: guessZone(lat, lng, `${name} ${display}`),
      mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`,
    });
  }
  return out;
}

function dedupeGeoResults(list) {
  const seen = new Set();
  const out = [];
  for (const r of list) {
    const key = `${r.name.toLowerCase()}|${r.lat.toFixed(3)}|${r.lng.toFixed(3)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
    if (out.length >= 6) break;
  }
  return out;
}

async function defaultSearchPlaces(q, fetcher = globalThis.fetch) {
  const fetchWithTimeout = async (target, headers = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try { return await fetcher(target, { headers, signal: controller.signal }); } finally { clearTimeout(timer); }
  };
  let results = [];
  try {
    const r = await fetchWithTimeout(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=14.5995&lon=120.9842&limit=8&lang=en`);
    if (r.ok) {
      const j = await r.json();
      results = normalizePhoton(j?.features);
    }
  } catch {}
  if (!results.length) {
    try {
      const r = await fetchWithTimeout(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=ph&limit=6&q=${encodeURIComponent(q)}`,
        { 'User-Agent': 'KwentoNatinDateScheduler/1.0 (https://chica.keicodes.dev)' }
      );
      if (r.ok) results = normalizeNominatim(await r.json());
    } catch {}
  }
  return dedupeGeoResults(results);
}

function extractNameFromMapsUrl(urlStr, html = '') {
  try {
    const u = new URL(urlStr);
    const placeMatch = /\/maps\/place\/([^/@]+)/.exec(u.pathname);
    if (placeMatch) {
      const decoded = decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')).trim();
      if (decoded && !/^-?\d/.test(decoded)) return clean(decoded, 120);
    }
    const q = u.searchParams.get('q') || u.searchParams.get('query') || '';
    if (q && !parseMapCoords(q)) return clean(q, 120);
  } catch {}
  if (html) {
    const og = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(html) || /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i.exec(html);
    if (og) {
      const t = og[1].replace(/\s*·\s*Google Maps$/i, '').replace(/\s*-\s*Google Maps$/i, '').trim();
      if (t && t.toLowerCase() !== 'google maps') return clean(t, 120);
    }
  }
  return '';
}

async function defaultResolveMapUrl(rawUrl, fetcher = globalThis.fetch) {
  const parsed = isAllowedMapsUrl(rawUrl);
  if (!parsed) throw new HttpError(400, 'invalid-map-url');
  let finalUrl = parsed.toString();
  let coords = parseMapCoords(finalUrl);
  let html = '';
  if (!coords || parsed.hostname === 'maps.app.goo.gl' || parsed.hostname === 'goo.gl') {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const r = await fetcher(finalUrl, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KwentoNatin/1.0)' }, signal: controller.signal });
      if (r.url && isAllowedMapsUrl(r.url)) finalUrl = r.url;
      coords = parseMapCoords(finalUrl);
      if (!coords || !extractNameFromMapsUrl(finalUrl)) {
        const text = await r.text();
        html = text.slice(0, 60000);
        if (!coords) coords = parseMapCoords(html);
      }
    } catch {
      // fall back to whatever we parsed from the original url
    } finally {
      clearTimeout(timer);
    }
  }
  const name = extractNameFromMapsUrl(finalUrl, html);
  if (!coords && !name) throw new HttpError(422, 'unresolved');
  let area = '';
  let address = '';
  if (coords) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        const rev = await fetcher(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lng}&addressdetails=1`,
          { headers: { 'User-Agent': 'KwentoNatinDateScheduler/1.0 (https://chica.keicodes.dev)' }, signal: controller.signal }
        );
        if (rev.ok) {
          const j = await rev.json();
          address = clean(j?.display_name || '', 220);
          const a = j?.address || {};
          area = [...new Set([a.suburb || a.neighbourhood, a.city || a.town || a.municipality, a.state || a.province].filter(Boolean).map(x => clean(String(x), 60)))].slice(0, 2).join(', ');
        }
      } finally { clearTimeout(timer); }
    } catch {}
  }
  const resolvedName = name || (address ? clean(address.split(',')[0], 120) : `${coords.lat}, ${coords.lng}`);
  return {
    name: resolvedName,
    area,
    address: address || area || resolvedName,
    ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
    zone: guessZone(coords?.lat, coords?.lng, `${resolvedName} ${address}`),
    mapUrl: coords ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${coords.lat},${coords.lng}`)}` : finalUrl,
  };
}

export function createApi({ store, notifyDate, notifyVoucher, channels, now = Date.now, fetcher = globalThis.fetch, searchPlaces, resolveMapUrl, photoKey = () => `m-${randomBytes(12).toString('base64url')}.jpg`, reportError = error => console.error('Chica API failed:', error.name) }) {
  const doSearch = searchPlaces || (q => defaultSearchPlaces(q, fetcher));
  const doResolve = resolveMapUrl || (u => defaultResolveMapUrl(u, fetcher));
  return async function api(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const url = new URL(req.originalUrl || req.url || '/', 'https://chica.keicodes.dev');
    const path = url.pathname;
    const host = String(req.headers?.host || '').split(':')[0];
    const legacyPath = /^chica-keicodes-dev-original\.(?:web\.app|firebaseapp\.com)$/.test(host) ? path.replace(/^\/ilychicaaa\//, '/ilychicaaa-original/') : path;
    if (mediaPath(legacyPath)) {
      if (!['GET','HEAD'].includes(req.method)) { res.setHeader('Allow','GET, HEAD'); return res.status(405).end(); }
      res.setHeader('Location',mediaUrl(legacyPath));
      res.setHeader('Cache-Control','public, max-age=3600');
      return res.status(302).end();
    }
    const routeMap = {
      '/api/dates': 'dates', '/api/memory': 'memory', '/api/photo': 'photo', '/api/cal': 'cal', '/api/date': 'send', '/api/redeem': 'redeem',
      '/api/places': 'places', '/api/places/search': 'places-search', '/api/places/resolve': 'places-resolve',
      '/date/api/places': 'places', '/date/api/places/search': 'places-search', '/date/api/places/resolve': 'places-resolve',
      '/vouchers/api/redeem': 'redeem',
    };
    const action = routeMap[path] || (/^\/date\/api\/(dates|memory|photo|cal|send|albums)$/.exec(path)?.[1]) || '';
    const methods = {
      albums: ['GET'], dates: ['GET', 'POST'], memory: ['POST'], photo: ['GET'], cal: ['GET'], send: ['GET', 'POST'], redeem: ['POST'],
      places: ['GET', 'POST', 'DELETE'], 'places-search': ['GET'], 'places-resolve': ['POST'],
    };
    if (!methods[action]) return res.status(404).json({ ok: false });
    if (!methods[action].includes(req.method)) { res.setHeader('Allow', methods[action].join(', ')); return res.status(405).json({ ok: false }); }
    if (req.rawBody?.length > 2_150_000) return res.status(413).json({ ok: false });
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    try {
      if (action === 'albums') return res.status(200).json({ok:true,albums:await store.readAlbums()});
      if (action === 'places') {
        if (req.method === 'GET') {
          const list = store.readPlaces ? await store.readPlaces() : [];
          return res.status(200).json({ ok: true, enabled: true, places: list });
        }
        if (req.method === 'DELETE') {
          const id = url.searchParams.get('id') || '';
          if (!PLACE_ID.test(id)) throw new HttpError(400);
          const next = await store.updatePlaces(list => list.filter(p => p && p.id !== id));
          return res.status(200).json({ ok: true, places: next });
        }
        const place = sanitizePlace(body, now());
        if (!place) throw new HttpError(400, 'invalid-place');
        const next = await store.updatePlaces(list => {
          const filtered = list.filter(p => p && p.id !== place.id);
          return [...filtered, place].slice(-MAX_PLACES);
        });
        return res.status(200).json({ ok: true, place, places: next });
      }
      if (action === 'places-search') {
        const q = clean(url.searchParams.get('q') || '', 120);
        if (q.length < 2) return res.status(200).json({ ok: true, results: [] });
        const results = await doSearch(q);
        return res.status(200).json({ ok: true, results });
      }
      if (action === 'places-resolve') {
        const rawUrl = clean(body.url, 500);
        if (!rawUrl) throw new HttpError(400, 'missing-url');
        const place = await doResolve(rawUrl);
        return res.status(200).json({ ok: true, place });
      }
      if (action === 'dates') {
        if (req.method === 'GET') return res.status(200).json({ ok: true, enabled: true, dates: dedupe(await store.readDates()) });
        const entry = sanitizePlan(body, now());
        if (!entry) throw new HttpError(400);
        await store.updateDates(list => upsert(list, entry));
        return res.status(200).json({ ok: true, enabled: true });
      }
      if (action === 'memory') {
        const id = typeof body.id === 'string' ? body.id : '';
        const note = clean(body.note, 300);
        const photo = typeof body.photo === 'string' ? body.photo : '';
        if (!PLAN_ID.test(id) || (!note && !photo)) throw new HttpError(400);
        const buffer = photo ? jpegBuffer(photo) : null;
        if (photo && !buffer) throw new HttpError(400, 'photo');
        const current = (await store.readDates()).find(entry => entry.id === id);
        if (!current || isCancelled(current)) throw new HttpError(404);
        if (statusOf(current) === 'missed' || statusOf(current) === 'moved') throw new HttpError(409, 'not-happened');
        if (current.date > manilaToday(now())) throw new HttpError(409, 'not-yet');
        const key = buffer ? photoKey() : '';
        if (buffer) { if (!PHOTO_KEY.test(key)) throw new Error('Invalid photo key'); await store.putPhoto(key, buffer); }
        let saved;
        let oldKey;
        try {
          await store.updateDates(list => {
            const latest = list.find(entry => entry.id === id);
            if (!latest || isCancelled(latest)) throw new HttpError(404);
            if (statusOf(latest) === 'missed' || statusOf(latest) === 'moved') throw new HttpError(409, 'not-happened');
            if (latest.date > manilaToday(now())) throw new HttpError(409, 'not-yet');
            oldKey = latest.mem?.photo || '';
            saved = { ...latest, mem: { note: note || latest.mem?.note || '', photo: key || oldKey, at: now() }, savedAt: now() };
            return upsert(list, saved);
          });
        } catch (error) { if (key) await store.deletePhoto(key).catch(() => {}); throw error; }
        if (key && oldKey && key !== oldKey) await store.deletePhoto(oldKey).catch(() => {});
        return res.status(200).json({ ok: true, entry: saved });
      }
      if (action === 'photo') {
        const key = url.searchParams.get('k') || '';
        if (!PHOTO_KEY.test(key)) throw new HttpError(404);
        const buffer = await store.getPhoto(key);
        if (!buffer) throw new HttpError(404);
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('Cache-Control', 'private, max-age=86400');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        return res.status(200).send(buffer);
      }
      if (action === 'cal') {
        const id = url.searchParams.get('id') || '';
        if (!PLAN_ID.test(id)) throw new HttpError(404);
        const entry = (await store.readDates()).find(item => item.id === id && !isCancelled(item));
        if (!entry) throw new HttpError(404);
        const plan = { ...entry, catTitle: entry.vibe };
        if (url.searchParams.get('f') === 'google') {
          const target = googleCalendarUrl(plan);
          if (!target) throw new HttpError(404);
          res.setHeader('Location', target);
          return res.status(302).end();
        }
        const calendar = icsFile(plan);
        if (!calendar) throw new HttpError(404);
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="Chico-and-Chica-date.ics"');
        return res.status(200).send(calendar);
      }
      if (action === 'send') {
        if (req.method === 'GET') return res.status(200).json({ ok: true, channels: channels() });
        const kind = ['new', 'change', 'cancel', 'accept', 'decline', 'missed', 'moved'].includes(body.kind) ? body.kind : 'new';
        const actor = body.actor === 'chico' ? 'chico' : 'chica';
        const plan = {
          vibe: clean(body.catTitle, 80), place: clean(body.place, 140), area: clean(body.area, 80),
          date: clean(body.date, 10), time: clean(body.time, 10), note: clean(body.note, 800),
          statusNote: clean(body.statusNote, 200),
          movedTo: validDate(body.movedTo) ? body.movedTo : '',
          movedToTime: clean(body.movedToTime, 10),
          customPlace: body.customPlace === true,
        };
        if (!plan.place || !validDate(plan.date) || !plan.time) throw new HttpError(400);
        const from = body.from && clean(body.from.place, 140) ? { place: clean(body.from.place, 140), area: clean(body.from.area, 80), date: clean(body.from.date, 10), time: clean(body.from.time, 10) } : null;
        const message = messages({ kind, actor, p: plan, from });
        if (!message) throw new HttpError(400);
        const calendarUrl = kind === 'cancel' || kind === 'decline' || kind === 'missed' ? '' : googleCalendarUrl({ ...plan, catTitle: plan.vibe });
        return res.status(200).json(await notifyDate({ ...message, calendarUrl, to: actor === 'chico' ? 'chica' : 'keith' }));
      }
      const number = Number(body.n);
      if (!Number.isInteger(number) || !VOUCHERS[number]) throw new HttpError(400);
      const when = new Date(now()).toLocaleString('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'short' });
      return res.status(200).json(await notifyVoucher(`CHICAAAAA REDEEMED VOUCHER #${number}: ${VOUCHERS[number]} (${when} PHT)`, `Voucher #${number} redeemed`));
    } catch (error) {
      if (!error.status) reportError(error);
      return res.status(error.status || 500).json({ ok: false, ...(error.reason ? { why: error.reason } : {}) });
    }
  };
}
