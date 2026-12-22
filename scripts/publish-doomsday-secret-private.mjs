import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { firebaseAccessToken } from './firebase-auth.mjs';

const project = 'chica-keicodes-dev';
const bucket = 'chica-keicodes-dev.firebasestorage.app';
const stagingDir = resolve('.local-doomsday-secret');
const firestoreDocUrl = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/_privateKeepsakes/doomsday-secret/content/reveal`;
const storagePrefix = '_private/keepsakes/doomsday-secret';

const ASSET_FILES = [
  { name: 'v1.jpg', contentType: 'image/jpeg', required: true },
  { name: 'v2.jpg', contentType: 'image/jpeg', required: true },
  { name: 'v3.jpg', contentType: 'image/jpeg', required: true },
  { name: 'v4.jpg', contentType: 'image/jpeg', required: true },
  { name: 's1.jpg', contentType: 'image/jpeg', required: true },
  { name: 's2.jpg', contentType: 'image/jpeg', required: true },
  { name: 'm1.glb', contentType: 'model/gltf-binary', required: false },
];

async function assertDenied(label, url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (![401, 403].includes(response.status)) {
    throw new Error(`Private resource is NOT denied (${response.status}) for ${label}; upload stopped.`);
  }
  console.log(`Denied check OK (${response.status}): ${label}`);
}

const token = await firebaseAccessToken();

// 1. Pre-flight: verify private Firestore & Storage namespaces reject unauthenticated reads.
await assertDenied('Firestore reveal doc (pre-flight)', firestoreDocUrl);
await assertDenied(
  'Storage _private listing (pre-flight)',
  `https://storage.googleapis.com/storage/v1/b/${bucket}/o?prefix=${encodeURIComponent(storagePrefix)}`
);
await assertDenied(
  'Storage object v1.jpg JSON API (pre-flight)',
  `https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(`${storagePrefix}/v1.jpg`)}`
);

// 2. Load & validate reveal.json without logging its private contents.
const reveal = JSON.parse(await readFile(resolve(stagingDir, 'reveal.json'), 'utf8'));
if (!reveal?.title || !Array.isArray(reveal.gallery) || reveal.gallery.length !== 4 || !Array.isArray(reveal.letterParagraphs)) {
  throw new Error('reveal.json is missing required fields.');
}

// 3. Upload private assets WITHOUT firebaseStorageDownloadTokens and with private no-store caching.
const uploaded = [];
for (const asset of ASSET_FILES) {
  if (asset.name === 'm1.glb' && !reveal.model?.available) {
    console.log('Skipping m1.glb (model.available is false).');
    continue;
  }
  const bytes = await readFile(resolve(stagingDir, asset.name));
  const md5 = createHash('md5').update(bytes).digest('base64');
  const sha = createHash('sha256').update(bytes).digest('hex');
  const objectName = `${storagePrefix}/${asset.name}`;
  const boundary = `ds-priv-${sha.slice(0, 16)}`;
  const metadata = {
    name: objectName,
    contentType: asset.contentType,
    md5Hash: md5,
    cacheControl: 'private, no-store, max-age=0',
    metadata: { sha256: sha },
  };
  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: ${asset.contentType}\r\n\r\n`
    ),
    bytes,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);

  const uploadRes = await fetch(
    `https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&name=${encodeURIComponent(objectName)}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
      signal: AbortSignal.timeout(120000),
    }
  );
  if (!uploadRes.ok) {
    throw new Error(`Private upload failed (${uploadRes.status}) for ${asset.name}`);
  }
  const meta = await uploadRes.json();
  if (Number(meta.size) !== bytes.length || meta.md5Hash !== md5) {
    throw new Error(`Checksum/size mismatch after uploading ${asset.name}`);
  }
  if (meta.metadata?.firebaseStorageDownloadTokens) {
    throw new Error(`Refusing download token on private asset ${asset.name}`);
  }
  uploaded.push({ name: asset.name, bytes: bytes.length, shaPrefix: sha.slice(0, 12) });
  console.log(`Uploaded private asset: ${asset.name} (${bytes.length} bytes, sha256:${sha.slice(0, 12)}…)`);
}

// 4. Write private reveal JSON to Firestore (denied to client SDKs).
const patchRes = await fetch(firestoreDocUrl, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    fields: {
      json: { stringValue: JSON.stringify(reveal) },
      updatedAt: { stringValue: new Date().toISOString() },
    },
  }),
  signal: AbortSignal.timeout(30000),
});
if (!patchRes.ok) {
  throw new Error(`Firestore private reveal write failed (${patchRes.status})`);
}
console.log('Stored private reveal document in Firestore (no content printed).');

// 5. Post-upload: verify unauthenticated direct reads remain denied across Firestore & Storage.
await assertDenied('Firestore reveal doc (post-upload)', firestoreDocUrl);
for (const item of uploaded) {
  const objectName = `${storagePrefix}/${item.name}`;
  await assertDenied(
    `Storage JSON API ${item.name} (post-upload)`,
    `https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(objectName)}`
  );
  await assertDenied(
    `Firebase Storage alt=media ${item.name} (post-upload)`,
    `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(objectName)}?alt=media`
  );
}

console.log(`Done: ${uploaded.length} private assets verified denied to public access.`);
