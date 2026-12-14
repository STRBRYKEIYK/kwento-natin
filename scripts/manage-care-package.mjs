import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { firebaseRequest } from './firebase-auth.mjs';
import { hashOwnerPassphrase, deriveMysteryState, validateTargetAt } from '../functions/src/care-package.js';

const PROJECT = 'chica-keicodes-dev';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/_privateKeepsakes/care-package`;

function fromFsValue(v) {
  if (!v) return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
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
  return { stringValue: String(v) };
}

async function readState() {
  try {
    const doc = await firebaseRequest(BASE);
    return fromFsDoc(doc);
  } catch (err) {
    if (String(err.message).includes('404')) return {};
    throw err;
  }
}

async function patchState(patch) {
  const keys = Object.keys(patch);
  const query = keys.map(k => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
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
  console.log('Current mystery state:', {
    ...safe,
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
  console.log('Usage: node scripts/manage-care-package.mjs [--status | --set-passphrase | --schedule <ISO|clear> [--message "..."] | --set-reveal <file.json> | --release | --seal [--archive]]');
}
