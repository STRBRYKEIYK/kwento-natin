import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { firebaseAccessToken } from './firebase-auth.mjs';
import { hashKeepsakeCode } from '../functions/src/auth/keepsake.js';

const project = 'chica-keicodes-dev';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/_privateKeepsakes/angkutob`;
const dir = resolve('.local-angkutob');
const token = await firebaseAccessToken();
const authorization = { Authorization: `Bearer ${token}` };
const assertDenied = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (![401, 403].includes(response.status)) throw new Error(`Private resource is not denied (${response.status}); publishing stopped.`);
};
// Security rules must deny client reads of the private configuration and content collection.
await assertDenied(base);
await assertDenied(`${base}/content/story`);
const content = JSON.parse(await readFile(resolve(dir, 'content.json'), 'utf8'));
if (content.evidence?.length) throw new Error('Chat screenshots were removed by the owner. Do not republish them.');
if (/SUPPLIED CHAT EXPORT|SUPPLIED SCREENSHOT|EXCERPT FROM/i.test(JSON.stringify(content))) throw new Error('Remove source labels from reader-facing copy before publication.');
let access;
try { access = JSON.parse(await readFile(resolve(dir, 'access.json'), 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; access = { code: randomBytes(18).toString('base64url'), salt: randomBytes(16).toString('hex'), version: randomBytes(16).toString('hex') }; }
await writeFile(resolve(dir, 'access.json'), JSON.stringify(access, null, 2) + '\n');
const fields = value => ({ fields: Object.fromEntries(Object.entries(value).map(([key, stringValue]) => [key, { stringValue }])) });
const patch = async (url, value) => {
  const response = await fetch(url, { method: 'PATCH', headers: { ...authorization, 'Content-Type': 'application/json' }, body: JSON.stringify(fields(value)), signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Private document write failed (${response.status})`);
};
// Store the document as a JSON string; the Admin SDK decodes it only after authentication.
await patch(`${base}/content/story`, { json: JSON.stringify(content) });
await patch(base, { salt: access.salt, codeHash: await hashKeepsakeCode(access.code, access.salt), version: access.version });
await assertDenied(base);
await assertDenied(`${base}/content/story`);
await writeFile(resolve(dir, 'PRIVATE-ACCESS.txt'), `Private keepsake access\n\nLink: https://chica.keicodes.dev/angkutob/\nPrivate code: ${access.code}\n\nShare the code only with Chica. It is not part of the website or Git. Sessions expire after 12 hours; ITABI AT I-LOCK revokes the session immediately.\n`);
console.log('Private story stored behind denied client rules. Access instructions saved locally in .local-angkutob/PRIVATE-ACCESS.txt; no code printed.');
