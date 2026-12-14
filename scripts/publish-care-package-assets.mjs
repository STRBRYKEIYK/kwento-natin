import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { firebaseAccessToken } from './firebase-auth.mjs';

const bucket = 'chica-keicodes-dev.firebasestorage.app';
const directory = 'public/assets/care-package';
const files = (await readdir(directory))
  .filter(name => /\.(?:jpg|jpeg|png)$/i.test(name))
  .sort();

if (files.length !== 13) {
  throw new Error(`Expected 13 approved care-package assets, found ${files.length}`);
}

const token = await firebaseAccessToken();
const updates = [];

for (const file of files) {
  const source = `${directory}/${file}`;
  const isPng = file.toLowerCase().endsWith('.png');
  const extension = isPng ? 'png' : 'jpg';
  const contentType = isPng ? 'image/png' : 'image/jpeg';
  const bytes = await readFile(source);
  const sha = createHash('sha256').update(bytes).digest('hex');
  const md5 = createHash('md5').update(bytes).digest('base64');
  const name = `library/sha256/${sha}.${extension}`;

  let response = await fetch(
    `https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(name)}`,
    { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) }
  );

  if (response.status === 404) {
    const boundary = `care-package-${randomUUID()}`;
    const metadata = {
      name,
      contentType,
      md5Hash: md5,
      cacheControl: 'public,max-age=31536000,immutable',
      metadata: {
        firebaseStorageDownloadTokens: randomUUID(),
        sha256: sha,
      },
    };
    const body = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: ${contentType}\r\n\r\n`
      ),
      bytes,
      Buffer.from(`\r\n--${boundary}--\r\n`),
    ]);
    response = await fetch(
      `https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=multipart&ifGenerationMatch=0&name=${encodeURIComponent(name)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
        signal: AbortSignal.timeout(60000),
      }
    );
  }

  if (!response.ok) {
    throw new Error(`Upload failed (${response.status}): ${source}`);
  }

  const metadata = await response.json();
  const downloadToken = metadata.metadata?.firebaseStorageDownloadTokens?.split(',')[0];
  if (Number(metadata.size) !== bytes.length || metadata.md5Hash !== md5 || !downloadToken) {
    throw new Error(`Cloud checksum mismatch: ${source}`);
  }

  updates.push({
    source,
    sha,
    object: {
      object: name,
      token: downloadToken,
      bytes: bytes.length,
      contentType,
      md5,
      generation: metadata.generation,
      verified: true,
    },
  });
  console.log(`Verified ${file} (${bytes.length} bytes)`);
}

const catalogPath = 'functions/src/media-catalog.json';
const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
if (catalog.bucket !== bucket) throw new Error('Unexpected media bucket');

for (const { source, sha, object } of updates) {
  catalog.sources[source] = sha;
  catalog.paths[source.slice('public'.length)] = sha;
  catalog.objects[sha] = object;
}

await writeFile(catalogPath, JSON.stringify(catalog, null, 2) + '\n');
console.log(`Published ${updates.length} checksum-verified care-package photos.`);
