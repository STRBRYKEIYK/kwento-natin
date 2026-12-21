import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { firebaseRequest } from './firebase-auth.mjs';
import { journeyDigest, JOURNEY_END } from '../functions/src/journey.js';

const project = 'chica-keicodes-dev';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/_privateDoomsdayJourneys/doomsday-2026`;
const privateDir = '.local-doomsday-clock';

await mkdir(privateDir, { recursive: true });
for (const url of [base, `${base}/dcEphemeral/share-chico`]) {
  const response = await fetch(url);
  if (![401, 403].includes(response.status)) {
    throw Error(`Client namespace not denied (${response.status}); setup stopped`);
  }
}

const field = value =>
  value instanceof Date
    ? { timestampValue: value.toISOString() }
    : typeof value === 'boolean'
      ? { booleanValue: value }
      : typeof value === 'number'
        ? { integerValue: String(value) }
        : { stringValue: String(value) };

const put = (url, value) =>
  firebaseRequest(url, {
    method: 'PATCH',
    body: JSON.stringify({
      fields: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, field(v)])),
    }),
  });

const docExists = async url => {
  try {
    await firebaseRequest(url);
    return true;
  } catch (err) {
    if (err.status === 404) return false;
    throw err;
  }
};

let access;
let createdOrRotated = false;
try {
  access = JSON.parse(await readFile(`${privateDir}/access.json`, 'utf8'));
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
}

if (!access || process.argv.includes('--rotate')) {
  access = {
    version: randomBytes(16).toString('hex'),
    chico: randomBytes(32).toString('base64url'),
    chica: randomBytes(32).toString('base64url'),
  };
  await writeFile(`${privateDir}/access.json`, JSON.stringify(access, null, 2));
  createdOrRotated = true;
}

// Fresh configuration disables collection until API, browser and rules tests pass.
const enabled = process.argv.includes('--enable');
await put(base, { enabled, privacyVerified: true, version: access.version });

for (const role of ['chico', 'chica']) {
  const inviteUrl = `${base}/dcEphemeral/invite-${journeyDigest(access[role])}`;
  // Write invites on fresh creation/rotation, or when missing — never overwrite an existing usedAt!
  if (createdOrRotated || !(await docExists(inviteUrl))) {
    await put(inviteUrl, {
      role,
      version: access.version,
      expiresAt: JOURNEY_END,
      expireAt: new Date(JOURNEY_END),
    });
  }
}

const ttlUrl = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/collectionGroups/dcEphemeral/fields/expireAt?updateMask=ttlConfig`;
const ttl = await firebaseRequest(ttlUrl, { method: 'PATCH', body: JSON.stringify({ ttlConfig: {} }) });
await writeFile(`${privateDir}/ttl-operation.json`, JSON.stringify(ttl, null, 2));

for (const role of ['chico', 'chica']) {
  await writeFile(
    `${privateDir}/${role.toUpperCase()}-PRIVATE-INVITE.txt`,
    `${role.toUpperCase()} ONLY\n\nOpen https://chica.keicodes.dev/doomsday-clock/#journey\nOne-time private invitation: ${access[role]}\n\nGive this code only to ${role === 'chico' ? 'Chico' : 'Chica'}. Enter it in the private journey form (never in a public URL). Sign-in only opens the private room; Share My Location asks for browser permission. Once enabled, sharing automatically resumes only within its unexpired consent window and while browser permission remains granted. Stop Sharing revokes it. Codes are single-use. Ask the owner to run setup with --rotate if access must be reset.\n`,
  );
}

console.log(
  `Journey configuration ${enabled ? 'enabled' : 'prepared but disabled'}. Separate invitation instructions saved locally; no codes printed.`,
);
