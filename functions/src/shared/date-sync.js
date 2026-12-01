import { mergeLists, slot, statusOf, isCancelled } from './dates-core.js';
import { sanitizePlan } from '../validation.js';

export const DATE_KEY = 'chica.dates.v1';
export const SERVER_CACHE_KEY = 'chica.dates.srv';
export const OUTBOX_KEY = 'chica.dates.pending.v1';
export const SYNC_EVENT = 'chica:dates-sync';
const LAST_SYNC_KEY = 'chica.dates.synced-at';
const active = new WeakMap();
const volatileWrites = new WeakMap();
const transient = new Map();
const fallbackStorage = { getItem: key => transient.get(key) || null, setItem: (key, value) => transient.set(key, value) };
const fields = ['id', 'date', 'time', 'place', 'area', 'address', 'lat', 'lng', 'mapUrl', 'vibe', 'pid', 'by', 'status', 'statusNote', 'movedTo', 'movedToTime', 'movedToId', 'movedFrom', 'note', 'sent'];
const valid = x => x && typeof x.id === 'string' && typeof x.date === 'string';
const storageOf = storage => { try { return storage || globalThis.localStorage || fallbackStorage; } catch { return fallbackStorage; } };

function read(key, storage) {
  const target = storageOf(storage);
  try { const a = JSON.parse(volatileWrites.get(target)?.get(key) ?? target.getItem(key) ?? '[]'); return Array.isArray(a) ? a.filter(valid) : []; } catch { return []; }
}
function write(key, value, storage) {
  const target = storageOf(storage), raw = JSON.stringify(value);
  try { target.setItem(key, raw); volatileWrites.get(target)?.delete(key); return true; } catch {
    if (!volatileWrites.has(target)) volatileWrites.set(target, new Map());
    volatileWrites.get(target).set(key, raw); return false;
  }
}
function announce(detail) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail }));
}
function fingerprint(x) {
  const canonical = sanitizePlan(x, 0) || x;
  return JSON.stringify(fields.map(k => k === 'status' ? statusOf(canonical) : k === 'sent' ? !!canonical[k] : canonical[k] == null ? '' : String(canonical[k])));
}
function samePlan(a, b) {
  return !!a && !!b && fingerprint({ ...a, id: b.id }) === fingerprint(b);
}
export const readServerDates = storage => read(SERVER_CACHE_KEY, storage);
export const pendingDateCount = storage => read(OUTBOX_KEY, storage).length;
export const readLocalDates = storage => {
  const remote = readServerDates(storage);
  const queued = read(OUTBOX_KEY, storage).map(entry => {
    const server = remoteFor(entry, remote);
    // A server timestamp for our previous request must not hide an edit made
    // while that request was in flight.
    const savedAt = server && fingerprint(server) === entry._base ? Math.max(entry.savedAt || 0, (server.savedAt || 0) + 1) : entry.savedAt;
    const { _base, ...plan } = entry;
    return { ...plan, savedAt };
  });
  return mergeLists(read(DATE_KEY, storage), queued);
};

export function enqueueDate(entry, storage) {
  const queue = read(OUTBOX_KEY, storage), previous = queue.find(x => x.id === entry.id);
  const pending = queue.filter(x => x.id !== entry.id);
  const base = remoteFor(entry, readServerDates(storage));
  const saved = write(OUTBOX_KEY, [...pending, { ...entry, _base: previous?._base ?? (base ? fingerprint(base) : '') }], storage);
  announce({ state: 'pending', pending: pending.length + 1 });
  return saved;
}

function acknowledge(entry, storage) {
  const queue = read(OUTBOX_KEY, storage);
  // An edit made while this request was running remains queued.
  write(OUTBOX_KEY, queue.flatMap(x => {
    if (x.id !== entry.id) return [x];
    if (fingerprint(x) === fingerprint(entry) && x.savedAt === entry.savedAt) return [];
    return [{ ...x, _base: fingerprint(entry) }];
  }), storage);
}

function remoteFor(entry, remote) {
  const matches = remote.filter(x => x.id === entry.id || slot(x) === slot(entry));
  return matches.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))[0];
}

export function syncDates({ url = '/date/api/dates', storage, fetcher = globalThis.fetch, now = Date.now } = {}) {
  const target = storageOf(storage);
  if (!active.has(target)) active.set(target, new Map());
  const jobs = active.get(target);
  if (jobs.has(url)) return jobs.get(url);
  const run = () => performSync({ url, storage: target, fetcher, now });
  const task = globalThis.navigator?.locks?.request ? navigator.locks.request('chica:date-sync', run) : run();
  const job = task.finally(() => jobs.delete(url));
  jobs.set(url, job);
  return job;
}

async function performSync({ url, storage, fetcher, now }) {
  let remote = readServerDates(storage), enabled = false, failed = false;
  let lastSyncedAt = 0;
  try { lastSyncedAt = Number(storage.getItem(LAST_SYNC_KEY) || 0); } catch {}
  async function request(options) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try { return await fetcher(url, { ...options, signal: controller.signal }); } finally { clearTimeout(timer); }
  }
  async function pull() {
    const response = await request({ cache: 'no-store' });
    const body = response.ok ? await response.json() : null;
    if (!body?.ok || !Array.isArray(body.dates)) throw new Error('date-sync-read');
    remote = body.dates.filter(valid); enabled = body.enabled === true;
    write(SERVER_CACHE_KEY, remote, storage);
    lastSyncedAt = now();
    try { storage.setItem(LAST_SYNC_KEY, String(lastSyncedAt)); } catch {}
  }
  try {
    await pull();
    if (enabled) {
      // Recover pre-outbox local saves without reviving a server cancellation.
      const queued = new Set(read(OUTBOX_KEY, storage).map(x => x.id));
      for (const entry of read(DATE_KEY, storage)) {
        if (queued.has(entry.id)) continue;
        const server = remoteFor(entry, remote);
        if (!server || (isCancelled(entry) && !isCancelled(server) && (entry.savedAt || 0) > (server.savedAt || 0)) || (!isCancelled(entry) && !isCancelled(server) && entry.sent && !server.sent && (entry.savedAt || 0) >= (server.savedAt || 0))) enqueueDate(entry, storage);
      }
      let changed = false;
      // Bound network work, never discard unacknowledged records.
      for (const entry of read(OUTBOX_KEY, storage).slice(0, 20)) {
        const current = read(OUTBOX_KEY, storage).find(x => x.id === entry.id);
        if (!current || fingerprint(current) !== fingerprint(entry) || current.savedAt !== entry.savedAt) continue;
        const server = remoteFor(entry, remote);
        if (samePlan(entry, server) || (server && (server.savedAt || 0) > (entry.savedAt || 0) && fingerprint(server) !== entry._base)) {
          acknowledge(entry, storage);
          continue;
        }
        const canonical = sanitizePlan(entry, 0) || entry;
        const payload = Object.fromEntries(fields.filter(k => k in canonical).map(k => [k, canonical[k]]));
        const response = await request({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload), keepalive: true });
        const result = response.ok ? await response.json() : null;
        if (!result?.ok) { failed = true; continue; }
        acknowledge(entry, storage); changed = true;
      }
      if (changed) await pull();
    }
  } catch { failed = true; }
  const pending = pendingDateCount(storage);
  const result = { all: mergeLists(readLocalDates(storage), remote), remote, enabled, pending, durable: !volatileWrites.get(storage)?.has(OUTBOX_KEY), state: failed || !enabled ? 'offline' : pending ? 'pending' : 'synced', lastSyncedAt };
  announce(result);
  return result;
}
