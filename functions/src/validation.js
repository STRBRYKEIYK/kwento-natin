export const PHOTO_KEY = /^m-[A-Za-z0-9_-]{16,32}\.jpg$/;
export const PLACE_ID = /^[a-z0-9-]{2,48}$/;
const CAT_IDS = ['urban', 'chill', 'scenic', 'food', 'art', 'intimate'];
const ZONE_IDS = ['rizal', 'metro', 'far'];
import { PLAN_ID, manilaToday, validPlanDate as validDate } from './shared/calendar-state.js';
export { PLAN_ID, manilaToday, validDate };
export const clean = (value, max) => typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max) : '';

export function validCoord(value, min, max) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 1e6) / 1e6 : null;
}

export function cleanMapUrl(value) {
  const s = clean(value, 400);
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return u.toString();
  } catch {
    return '';
  }
}

export function sanitizePlan(body, now = Date.now()) {
  if (!body || typeof body !== 'object' || !PLAN_ID.test(body.id) || !validDate(body.date)) return null;
  const lat = validCoord(body.lat, -90, 90);
  const lng = validCoord(body.lng, -180, 180);
  const status = ['confirmed', 'proposed', 'cancelled', 'missed', 'moved'].includes(body.status) ? body.status : 'confirmed';
  const statusNote = clean(body.statusNote, 200);
  const movedTo = validDate(body.movedTo) ? body.movedTo : '';
  const movedToTime = clean(body.movedToTime, 10);
  const movedToId = typeof body.movedToId === 'string' && PLAN_ID.test(body.movedToId) ? body.movedToId : '';
  const movedFrom = validDate(body.movedFrom) ? body.movedFrom : '';
  const address = clean(body.address, 220);
  const mapUrl = cleanMapUrl(body.mapUrl);
  return {
    id: body.id, date: body.date, time: clean(body.time, 10), place: clean(body.place, 140), area: clean(body.area, 80),
    vibe: clean(body.vibe, 80), pid: typeof body.pid === 'string' && PLACE_ID.test(body.pid) ? body.pid : '',
    by: body.by === 'chico' ? 'chico' : 'chica', status,
    note: clean(body.note, 300), sent: body.sent === true, savedAt: now,
    ...(statusNote ? { statusNote } : {}),
    ...(movedTo ? { movedTo } : {}),
    ...(movedToTime ? { movedToTime } : {}),
    ...(movedToId ? { movedToId } : {}),
    ...(movedFrom ? { movedFrom } : {}),
    ...(address ? { address } : {}),
    ...(mapUrl ? { mapUrl } : {}),
    ...(lat !== null && lng !== null ? { lat, lng } : {}),
  };
}

export function sanitizePlace(body, now = Date.now()) {
  if (!body || typeof body !== 'object') return null;
  const name = clean(body.name, 120);
  if (name.length < 2) return null;
  const id = typeof body.id === 'string' && PLACE_ID.test(body.id) ? body.id : `cp-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const lat = validCoord(body.lat, -90, 90);
  const lng = validCoord(body.lng, -180, 180);
  const address = clean(body.address, 220);
  const mapUrl = cleanMapUrl(body.mapUrl);
  if (lat === null && lng === null && !mapUrl && !address) return null;
  const catId = CAT_IDS.includes(body.catId) ? body.catId : 'food';
  const zone = ZONE_IDS.includes(body.zone) ? body.zone : 'metro';
  const budget = [1, 2, 3].includes(Number(body.budget)) ? Number(body.budget) : 2;
  const highlights = Array.isArray(body.highlights)
    ? body.highlights.map(x => clean(x, 80)).filter(Boolean).slice(0, 4)
    : [];
  return {
    id,
    name,
    area: clean(body.area, 100),
    address,
    catId,
    zone,
    budget,
    highlights,
    ...(lat !== null && lng !== null ? { lat, lng } : {}),
    ...(mapUrl ? { mapUrl } : {}),
    by: body.by === 'chico' ? 'chico' : 'chica',
    custom: true,
    savedAt: now,
  };
}

export function jpegBuffer(photo) {
  const prefix = 'data:image/jpeg;base64,';
  if (typeof photo !== 'string' || !photo.startsWith(prefix) || photo.length > 2_100_000) return null;
  const value = photo.slice(prefix.length);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return null;
  const buffer = Buffer.from(value, 'base64');
  return buffer.length >= 200 && buffer.length <= 1_500_000 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff ? buffer : null;
}
