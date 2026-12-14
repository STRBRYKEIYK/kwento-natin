import { readFile } from 'node:fs/promises';
import { createHash, randomBytes } from 'node:crypto';
import { firebaseRequest } from './firebase-auth.mjs';
import { hashIp, hashOwnerPassphrase, deriveMysteryState, validateTargetAt, validateTrackingUrl } from '../functions/src/care-package.js';

const PROJECT = 'chica-keicodes-dev';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/_privateKeepsakes/care-package`;
const ENROLL_TTL_MS = 15 * 60 * 1000;

function fromFsValue(v) {
  if (!v) return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('arrayValue' in v) {
    return (v.arrayValue.values || []).map(fromFsValue).filter((x) => x !== undefined);
  }
  return undefined;
}

function fromFsDoc(doc) {
  const fields = doc?.fields || {};
  const out = {};
  for (const [k, v] of Object.entries(fields)) out[k] = fromFsValue(v);
  return out;
}

function toFsValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toFsValue) } };
  return { stringValue: String(v) };
}

async function readState() {
  try {
    const doc = await firebaseRequest(BASE);
    return fromFsDoc(doc);
  } catch (err) {
    if (String(err.message).includes('404') || err.status === 404) return {};
    throw err;
  }
}

async function patchState(patch) {
  const keys = Object.keys(patch);
  const query = keys.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  const fields = {};
  for (const [k, v] of Object.entries(patch)) fields[k] = toFsValue(v);
  const doc = await firebaseRequest(`${BASE}?${query}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields }),
  });
  return fromFsDoc(doc);
}

const args = process.argv.slice(2);
const flagValue = (name) => {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : undefined;
};

if (args.includes('--status') || args.length === 0) {
  const state = await readState();
  const safe = { ...state };
  delete safe.salt;
  delete safe.codeHash;
  const ipCount = Array.isArray(safe.allowedIpHashes) ? safe.allowedIpHashes.length : 0;
  delete safe.allowedIpHashes;
  console.log('Current mystery state:', {
    ...safe,
    allowedIpCount: ipCount,
    deviceVersion: safe.deviceVersion || 1,
    derivedState: deriveMysteryState(state, Date.now()),
    hasOwnerConfig: Boolean(state.salt && state.codeHash),
  });
} else if (args.includes('--set-passphrase')) {
  const passphrase = process.env.CARE_PACKAGE_PASSPHRASE || flagValue('--set-passphrase');
  if (!passphrase || passphrase.length < 8) {
    throw new Error('Provide a passphrase >= 8 chars via CARE_PACKAGE_PASSPHRASE env var.');
  }
  const salt = randomBytes(16).toString('hex');
  const codeHash = await hashOwnerPassphrase(passphrase, salt);
  await patchState({ salt, codeHash, updatedAt: new Date().toISOString() });
  console.log('Owner passphrase hash updated in _privateKeepsakes/care-package.');
} else if (args.includes('--allow-ip')) {
  const ip = flagValue('--allow-ip');
  if (!ip) throw new Error('Provide --allow-ip <ip-address>');
  const h = hashIp(ip);
  const current = await readState();
  const existing = Array.isArray(current.allowedIpHashes) ? current.allowedIpHashes : [];
  const nextIps = [...new Set([...existing, h])].slice(-10);
  await patchState({
    allowedIpHashes: nextIps,
    requireDeviceOrIp: true,
    updatedAt: new Date().toISOString(),
  });
  console.log(`Added hashed IP (${h.slice(0, 12)}...) to allowlist (${nextIps.length} total).`);
} else if (args.includes('--allow-my-ip')) {
  const ipRes = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(10000) });
  if (!ipRes.ok) throw new Error('Could not resolve current public IP.');
  const { ip } = await ipRes.json();
  if (!ip) throw new Error('Empty IP returned by ipify.');
  const h = hashIp(ip);
  const current = await readState();
  const existing = Array.isArray(current.allowedIpHashes) ? current.allowedIpHashes : [];
  const nextIps = [...new Set([...existing, h])].slice(-10);
  await patchState({
    allowedIpHashes: nextIps,
    requireDeviceOrIp: true,
    updatedAt: new Date().toISOString(),
  });
  console.log(`Added your current IP (${ip}) hash (${h.slice(0, 12)}...) to allowlist (${nextIps.length} total).`);
} else if (args.includes('--clear-ips')) {
  await patchState({
    allowedIpHashes: [],
    updatedAt: new Date().toISOString(),
  });
  console.log('Cleared all allowlisted IP hashes.');
} else if (args.includes('--mint-device-link')) {
  const label = flagValue('--label') || 'Keith Device';
  const token = randomBytes(24).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const nowMs = Date.now();
  await firebaseRequest(`${BASE}/enrollTokens/${tokenHash}`, {
    method: 'PATCH',
    body: JSON.stringify({
      fields: {
        createdAt: { integerValue: String(nowMs) },
        expiresAt: { integerValue: String(nowMs + ENROLL_TTL_MS) },
        label: { stringValue: label },
      },
    }),
  });
  console.log('One-time device authorization link (valid 15 minutes):');
  console.log(`https://chica.keicodes.dev/care-package/?dispatch=${token}`);
} else if (args.includes('--revoke-devices')) {
  const current = await readState();
  const nextVersion = Number(current.deviceVersion || 1) + 1;
  await patchState({
    deviceVersion: nextVersion,
    requireDeviceOrIp: true,
    updatedAt: new Date().toISOString(),
  });
  console.log(`Revoked all previously enrolled devices (deviceVersion -> ${nextVersion}).`);
} else if (args.includes('--schedule')) {
  const rawTarget = flagValue('--schedule');
  const targetAt = rawTarget === 'clear' ? null : validateTargetAt(rawTarget);
  if (targetAt === undefined) {
    throw new Error('Pass an ISO 8601 timestamp with offset (e.g. 2026-12-25T23:11:00+08:00) or "clear".');
  }
  const patch = {
    id: 'mystery-09',
    title: flagValue('--title') || 'Special Delivery No. ???',
    targetAt,
    released: false,
    releasedAt: null,
    archived: false,
    updatedAt: new Date().toISOString(),
  };
  const msg = flagValue('--message');
  if (msg !== undefined) patch.publicMessage = msg;
  const next = await patchState(patch);
  console.log('Scheduled mystery package:', { targetAt: next.targetAt, state: deriveMysteryState(next, Date.now()) });
} else if (args.includes('--set-reveal')) {
  const file = flagValue('--set-reveal');
  if (!file) throw new Error('Provide --set-reveal <path-to-json>');
  const payload = JSON.parse(await readFile(file, 'utf8'));
  await firebaseRequest(`${BASE}/content/mystery`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: { json: { stringValue: JSON.stringify(payload) } } }),
  });
  console.log('Updated private mystery reveal payload.');
} else if (args.includes('--set-reveal-fields')) {
  const title = flagValue('--title') || 'A Special Delivery Is On Its Way';
  const message = flagValue('--message') || '';
  const rawLinks = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--link' && i + 1 < args.length) rawLinks.push(args[i + 1]);
  }
  const trackingLinks = [];
  for (const rawEntry of rawLinks) {
    const parts = rawEntry.includes('|') ? rawEntry.split('|') : ['', rawEntry];
    const lbl = parts.length > 1 ? parts[0].trim() : '';
    const urlStr = parts.length > 1 ? parts.slice(1).join('|').trim() : parts[0].trim();
    const validated = validateTrackingUrl(urlStr);
    if (!validated) throw new Error(`Invalid https:// tracking link: ${urlStr}`);
    trackingLinks.push({ label: lbl, url: validated });
  }
  const itemsRaw = flagValue('--items') || '';
  const contents = itemsRaw
    ? itemsRaw.split(';').map((s) => s.trim()).filter(Boolean)
    : [];
  const payload = {
    title,
    message,
    story: message,
    trackingLinks,
    trackingUrl: trackingLinks[0]?.url || null,
    trackingLabel: trackingLinks[0]?.label || '',
    contents,
    photos: [],
  };
  await firebaseRequest(`${BASE}/content/mystery`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: { json: { stringValue: JSON.stringify(payload) } } }),
  });
  console.log('Updated private mystery reveal message, items, and tracking links.');
} else if (args.includes('--release')) {
  const current = await readState();
  const nowMs = Date.now();
  if (!current.targetAt || nowMs < Date.parse(current.targetAt)) {
    throw new Error('Cannot release before targetAt (' + (current.targetAt || 'unscheduled') + ').');
  }
  const next = await patchState({
    released: true,
    releasedAt: new Date(nowMs).toISOString(),
    archived: false,
    updatedAt: new Date(nowMs).toISOString(),
  });
  console.log('Mystery package released:', { state: deriveMysteryState(next, nowMs), releasedAt: next.releasedAt });
} else if (args.includes('--seal')) {
  const next = await patchState({
    released: false,
    releasedAt: null,
    archived: args.includes('--archive'),
    updatedAt: new Date().toISOString(),
  });
  console.log('Mystery package sealed:', { state: deriveMysteryState(next, Date.now()) });
} else {
  console.log(
    'Usage: node scripts/manage-care-package.mjs [--status | --set-passphrase | --allow-ip <ip> | --allow-my-ip | --clear-ips | --mint-device-link [--label "..."] | --revoke-devices | --schedule <ISO|clear> [--message "..."] | --set-reveal <file.json> | --release | --seal [--archive]]'
  );
}
