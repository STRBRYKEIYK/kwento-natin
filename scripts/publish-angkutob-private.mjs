import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes, createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { firebaseAccessToken } from './firebase-auth.mjs';
import { hashKeepsakeCode } from '../functions/src/auth/keepsake.js';

const project = 'chica-keicodes-dev';
const bucket = `${project}.firebasestorage.app`;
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
for (let i = 1; i <= 3; i++) {
  const bytes = await readFile(resolve(dir, `image${i}.png`));
  const name = `_private/keepsakes/angkutob/image${i}.png`;
  const metadata = { name, contentType: 'image/png', cacheControl: 'private,no-store', metadata: { sha256: createHash('sha256').update(bytes).digest('hex') } };
  const boundary = `private-${randomBytes(12).toString('hex')}`;
  const body = Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: image/png\r\n\r\n`), bytes, Buffer.from(`\r\n--${boundary}--\r\n`)]);
  const response = await fetch(`https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&name=${encodeURIComponent(name)}`, { method: 'POST', headers: { ...authorization, 'Content-Type': `multipart/related; boundary=${boundary}` }, body, signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`Private image upload failed (${response.status})`);
  const uploaded = await response.json();
  if (Number(uploaded.size) !== bytes.length || uploaded.md5Hash !== createHash('md5').update(bytes).digest('base64') || uploaded.metadata?.firebaseStorageDownloadTokens) throw new Error('Private image metadata mismatch');
  await assertDenied(`https://storage.googleapis.com/${bucket}/${name}`);
  await assertDenied(`https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(name)}?alt=media`);
  console.log(`Private screenshot ${i}: checksum verified; public access denied.`);
}
await patch(base, { salt: access.salt, codeHash: await hashKeepsakeCode(access.code, access.salt), version: access.version });
await assertDenied(base);
await assertDenied(`${base}/content/story`);
await writeFile(resolve(dir, 'PRIVATE-ACCESS.txt'), `Private keepsake access\n\nLink: https://chica.keicodes.dev/angkutob/\nPrivate code: ${access.code}\n\nShare the code only with Chica. It is not part of the website or Git. Sessions expire after 12 hours; ITABI AT I-LOCK revokes the session immediately.\n`);
console.log('Private story stored behind denied client rules. Access instructions saved locally in .local-angkutob/PRIVATE-ACCESS.txt; no code printed.');
