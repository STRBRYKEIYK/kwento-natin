import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PLAKA_TRACK, PLAKA_DEDICATION } from '../src/pages/plakaData.js';
import { mediaUrl, mediaObject } from '../functions/src/shared/media.js';

const directory = '.firebase-hosting/main';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const files = await readdir(`${directory}/assets`);
const patterns = [/^PlakaPage-.*\.js$/, /^PlakaPage-.*\.css$/, /^libraryData-.*\.js$/];
const artifacts = patterns.map(pattern => files.find(file => pattern.test(file)));
assert.ok(artifacts.every(Boolean), 'Missing page, style or library artifact');
async function get(url, headers) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
  return { status: response.status, bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '', range: response.headers.get('content-range') };
}
const manifest = JSON.parse(await readFile('public/models/plaka/manifest.json', 'utf8'));
const hosts = process.env.PLAKA_VERIFY_HOST ? [process.env.PLAKA_VERIFY_HOST] : ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app'];
for (const host of hosts) {
  const htmlResponse = await get(`${host}/plaka/`);
  assert.equal(htmlResponse.status, 200);
  const html = htmlResponse.bytes.toString('utf8');
  assert.ok(html.includes('CHICO RECORDS — SA LAHAT NG BUKAS, IKAW'));
  assert.ok(html.includes('noindex,nofollow,noarchive'));
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath?.startsWith('/assets/'));
  const entry = await get(new URL(entryPath, host));
  assert.equal(sha(entry.bytes), sha(await readFile(`${directory}${entryPath}`)));
  assert.ok(entry.bytes.toString().includes(artifacts[0]));
  let combined = '';
  for (const file of artifacts) {
    const result = await get(`${host}/assets/${file}`);
    assert.equal(result.status, 200);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/assets/${file}`)), `Live mismatch: ${file}`);
    combined += result.bytes.toString();
  }
  assert.ok(combined.includes('/plaka'));
  for (const paragraph of PLAKA_DEDICATION) assert.ok(combined.includes(paragraph), 'Dedication missing');
  assert.ok(!/chat\.txt|<image omitted>|<video omitted>/.test(combined));
  const cover = await get(`${host}${PLAKA_TRACK.cover}`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile(`public${PLAKA_TRACK.cover}`)));
  for (const model of manifest.models) {
    const live = await get(`${host}/models/plaka/${model.file}`);
    assert.equal(live.status, 200);
    assert.equal(sha(live.bytes), model.sha256, `Model mismatch: ${model.file}`);
  }
  console.log(`PASS ${host}/plaka/ — tested build hashes, route, full dedication, library, cover and both real models`);
}
const song = mediaObject(PLAKA_TRACK.audioSrc);
assert.ok(song?.verified && song.contentType === 'audio/mpeg');
const original = await readFile('public/assets/plaka/sa-lahat-ng-bukas-ikaw.mp3');
assert.equal(createHash('md5').update(original).digest('base64'), song.md5);
const liveSong = await get(mediaUrl(PLAKA_TRACK.audioSrc), { Range: 'bytes=0-1023' });
assert.equal(liveSong.status, 206);
assert.equal(Number(liveSong.range?.split('/')[1]), original.length);
assert.ok(liveSong.bytes.equals(original.subarray(0, 1024)));
console.log(`PASS final supplied recording — verified original checksum, ${song.bytes} bytes, live byte-range seeking`);
