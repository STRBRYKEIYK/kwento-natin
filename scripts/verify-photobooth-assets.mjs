import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PHOTOBOOTH_BATCHES } from '../src/pages/photoboothData.js';
import { mediaObject } from '../functions/src/shared/media.js';

const assets = PHOTOBOOTH_BATCHES.flatMap(batch => [...batch.photos, batch.strip, batch.video]);
assert.equal(assets.length, 20);
assert.equal(new Set(assets.map(asset => asset.src)).size, 20);
for (const asset of assets) {
  const object = mediaObject(asset.src);
  assert.ok(object?.verified, `Missing verified catalog entry: ${asset.alt}`);
  const response = await fetch(asset.src, { signal: AbortSignal.timeout(60000) });
  assert.equal(response.status, 200, asset.alt);
  assert.ok(response.headers.get('content-type')?.startsWith(object.contentType));
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.length, object.bytes);
  assert.equal(createHash('md5').update(bytes).digest('base64'), object.md5, asset.alt);
  if (object.contentType === 'video/mp4') {
    const range = await fetch(asset.src, { headers: { Range: 'bytes=0-1023' }, signal: AbortSignal.timeout(30000) });
    assert.equal(range.status, 206, 'Videos support seeking and partial downloads');
    assert.equal((await range.arrayBuffer()).byteLength, 1024);
    const poster = mediaObject(asset.poster);
    assert.equal(poster?.contentType, 'image/jpeg');
  }
  console.log(`PASS ${asset.alt} (${object.bytes} bytes)`);
}
if (process.argv.includes('--build')) {
  const html = await readFile('.firebase-hosting/main/photobooth/index.html', 'utf8');
  assert.ok(html.includes('<title>11:11 PM · OUR LOVE BEYOND THE FRAMES</title>'));
  assert.ok(html.includes(PHOTOBOOTH_BATCHES[1].strip.src.replaceAll('&', '&amp;')));
  console.log('PASS photobooth invitation and original photo preview');
}
