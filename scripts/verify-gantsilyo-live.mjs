import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { mediaUrl } from '../functions/src/shared/media.js';
import { GANTSILYO_LETTER, GANTSILYO_FLOWERS, GANTSILYO_PHOTO, GANTSILYO_MEMORY } from '../src/pages/gantsilyoData.js';

const directory = '.firebase-hosting/main/assets';
const files = await readdir(directory);
const patterns = [/^GantsilyoPage-.*\.js$/, /^GantsilyoPage-.*\.css$/, /^LibraryPage-.*\.js$/, /^libraryData-.*\.js$/, /^GantsilyoModel-.*\.js$/, /^gantsilyoData-.*\.js$/];
const artifacts = patterns.map(pattern => files.find(file => pattern.test(file)));
assert.ok(artifacts.every(Boolean), 'Missing page, library or style artifact');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  assert.equal(response.status, 200, `HTTP ${response.status}: ${url}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
}
const hosts = process.env.GANTSILYO_VERIFY_HOST ? [process.env.GANTSILYO_VERIFY_HOST] : ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app'];
for (const host of hosts) {
  const html = (await get(`${host}/gantsilyo/`)).bytes.toString('utf8');
  assert.ok(html.includes('<title>11:11 PM · THE FLOWERS THAT NEVER WILT</title>'));
  assert.ok(!html.includes('content="undefined"'));
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath);
  const entry = (await get(new URL(entryPath, host))).bytes.toString('utf8');
  assert.ok(entry.includes(artifacts[0]));
  assert.match(entry, /path\s*:\s*["'`]\/gantsilyo["'`]/);
  const bundles = {};
  for (const file of artifacts) {
    const result = await get(`${host}/assets/${file}`);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/${file}`)), `Live mismatch: ${file}`);
    bundles[file] = result.bytes.toString('utf8');
  }
  const page = bundles[artifacts[0]] + bundles[artifacts[5]];
  for (const paragraph of GANTSILYO_LETTER) for (const line of paragraph.split('\n')) assert.ok(page.includes(line), 'Missing letter content');
  for (const flower of GANTSILYO_FLOWERS) assert.ok(page.includes(flower.body), 'Missing flower note');
  assert.ok(page.includes(GANTSILYO_MEMORY.quote));
  assert.ok(bundles[artifacts[3]].includes('/gantsilyo'));
  const cover = await get(`${host}/menu/img/gantsilyo.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile('public/menu/img/gantsilyo.svg')));
  const model = await get(`${host}/models/gantsilyo.glb`);
  assert.equal(sha(model.bytes), sha(await readFile('public/models/gantsilyo.glb')));
  console.log(`PASS ${host}/gantsilyo/ — current route, JS/CSS hashes, library, complete letter, notes and cover`);
}
const photo = await get(mediaUrl(GANTSILYO_PHOTO.src));
assert.match(photo.type, /image\/jpeg/);
assert.equal(sha(photo.bytes), sha(await readFile(`public${GANTSILYO_PHOTO.src}`)));
console.log('PASS original bouquet photograph verified byte-for-byte from Firebase Storage');
