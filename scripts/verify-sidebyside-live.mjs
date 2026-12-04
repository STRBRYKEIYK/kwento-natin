import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { mediaUrl } from '../functions/src/shared/media.js';
import { SIDE_BY_SIDE_LETTER, SIDE_BY_SIDE_PHOTOS, SIDE_BY_SIDE_WISH } from '../src/pages/sideBySideData.js';

const directory = '.firebase-hosting/main/assets';
const files = await readdir(directory);
const patterns = [/^SideBySidePage-.*\.js$/, /^SideBySidePage-.*\.css$/, /^SideBySideModels-.*\.js$/, /^LibraryPage-.*\.js$/, /^sidebyside-capybara-web-.*\.glb$/, /^libraryData-.*\.js$/];
const artifacts = patterns.map(pattern => files.find(file => pattern.test(file)));
assert.ok(artifacts.every(Boolean), 'Missing built page, model, library or styles');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  assert.equal(response.status, 200, `HTTP ${response.status}: ${url}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
}
for (const host of ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app']) {
  const page = await get(`${host}/sidebyside/`);
  const html = page.bytes.toString('utf8');
  assert.ok(html.includes('<title>11:11 PM · SOMEDAY, SIDE BY SIDE</title>'));
  assert.ok(!html.includes('content="undefined"'));
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath);
  const entry = (await get(new URL(entryPath, host))).bytes.toString('utf8');
  assert.ok(entry.includes(artifacts[0]));
  assert.match(entry, /path\s*:\s*["'`]\/sidebyside["'`]/);
  const bundles = {};
  for (const file of artifacts) {
    const result = await get(`${host}/assets/${file}`);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/${file}`)), `Live mismatch: ${file}`);
    bundles[file] = result.bytes.toString('utf8');
  }
  for (const paragraph of SIDE_BY_SIDE_LETTER) for (const line of paragraph.split('\n')) assert.ok(bundles[artifacts[0]].includes(line), 'Missing full letter content');
  assert.ok(bundles[artifacts[0]].includes(SIDE_BY_SIDE_WISH));
  assert.ok(bundles[artifacts[5]].includes('/sidebyside'));
  assert.ok(!bundles[artifacts[0]].includes('DALAWANG INSTANCE'));
  const cover = await get(`${host}/menu/img/sidebyside.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile('public/menu/img/sidebyside.svg')));
  console.log(`PASS ${host}/sidebyside/ — current route, JS/CSS, library, full letter, wish, cover and complete model hashes`);
}
for (const photo of SIDE_BY_SIDE_PHOTOS) {
  const result = await get(mediaUrl(photo.src));
  assert.match(result.type, /image\/jpeg/);
  assert.equal(sha(result.bytes), sha(await readFile(`public${photo.src}`)), `Original photo mismatch: ${photo.id}`);
}
console.log('PASS all four original photographs verified byte-for-byte from Firebase Storage');
