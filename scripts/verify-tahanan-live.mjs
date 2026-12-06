import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { TAHANAN_LETTER, TAHANAN_JOURNEY, TAHANAN_GALLERY, TAHANAN_SONGS, TAHANAN_FINALE } from '../src/pages/tahananData.js';
import { mediaUrl, mediaObject } from '../functions/src/shared/media.js';

const directory = '.firebase-hosting/main';
const files = await readdir(`${directory}/assets`);
const patterns = [/^TahananPage-.*\.js$/, /^TahananPage-.*\.css$/, /^libraryData-.*\.js$/, /^LibraryPage-.*\.js$/, /^TahananRoom-.*\.js$/];
const artifacts = patterns.map(pattern => files.find(file => pattern.test(file)));
assert.ok(artifacts.every(Boolean), 'Missing page, style or library artifact');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  assert.equal(response.status, 200, `HTTP ${response.status}: ${url}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
}
const hosts = process.env.TAHANAN_VERIFY_HOST
  ? [process.env.TAHANAN_VERIFY_HOST]
  : ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app'];
const modelManifest = JSON.parse(await readFile('public/models/tahanan/manifest.json', 'utf8'));
for (const model of modelManifest.models) {
  assert.equal(sha(await readFile(`public/models/tahanan/${model.file}`)), model.sha256, 'Mobile model checksum changed');
  assert.equal(sha(await readFile(model.source)), model.sourceSha256, 'Original model was changed');
  assert.ok(model.triangles < 650000 && model.bytes < 4 * 1024 ** 2, 'Mobile model budget exceeded');
}

for (const host of hosts) {
  const html = (await get(`${host}/tahanan/`)).bytes.toString('utf8');
  assert.ok(html.includes('<title>11:11 PM · TAHANAN — PARA SA AKING CHICAAAA</title>'));
  assert.ok(html.includes('noindex,nofollow,noarchive'));
  assert.ok(!html.includes('content="undefined"'));
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath?.startsWith('/assets/'));
  const entry = (await get(new URL(entryPath, host))).bytes;
  assert.equal(sha(entry), sha(await readFile(`${directory}${entryPath}`)), 'Live entry differs from tested build');
  assert.ok(entry.toString('utf8').includes(artifacts[0]));
  assert.match(entry.toString('utf8'), /path\s*:\s*["'`]\/tahanan["'`]/);
  const bundles = {};
  const pending = [...artifacts, ...files.filter(file => /^(?:tahananData|useTahananAudio)-.*\.js$/.test(file))];
  for (const file of pending) {
    if (bundles[file]) continue;
    const result = await get(`${host}/assets/${file}`);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/assets/${file}`)), `Live mismatch: ${file}`);
    bundles[file] = result.bytes.toString('utf8');
    if (file.endsWith('.js')) {
      for (const match of bundles[file].matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']\.\/([^"']+\.(?:js|css))["']/g)) {
        if (!pending.includes(match[1])) pending.push(match[1]);
      }
    }
  }
  const page = Object.values(bundles).join('\n');
  for (const paragraph of TAHANAN_LETTER) assert.ok(page.includes(paragraph), 'Missing letter paragraph');
  for (const place of TAHANAN_JOURNEY) assert.ok(page.includes(place.body), 'Missing room note');
  for (const song of TAHANAN_SONGS) assert.ok(page.includes(song.title), 'Missing record-player track');
  assert.ok(page.includes(TAHANAN_FINALE.body), 'Missing 11:11 finale');
  assert.ok(bundles[artifacts[2]].includes('/tahanan'));
  assert.ok(!/chat\.txt|chat\.md|<image omitted>|<video omitted>/.test(page));
  const cover = await get(`${host}/menu/img/tahanan.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile('public/menu/img/tahanan.svg')));
  for (const model of modelManifest.models) {
    const result = await get(`${host}/models/tahanan/${model.file}`);
    assert.equal(sha(result.bytes), model.sha256, `Live model mismatch: ${model.file}`);
  }
  console.log(`PASS ${host}/tahanan/ — current route, room/dependency hashes, complete letter, four places, songs, finale, library and cover`);
}

for (const src of new Set([...TAHANAN_JOURNEY.map(place => place.photo.src), ...TAHANAN_GALLERY.map(photo => photo.src), ...TAHANAN_SONGS.map(track => track.src)])) {
  assert.ok(mediaObject(src)?.verified, `Unverified media: ${src}`);
  const response = await fetch(mediaUrl(src), { headers: { Range: 'bytes=0-511' }, signal: AbortSignal.timeout(45000) });
  assert.equal(response.status, 206, `Media range unavailable: ${src}`);
  assert.equal(Number(response.headers.get('content-range')?.split('/')[1]), mediaObject(src).bytes, `Media size mismatch: ${src}`);
  await response.arrayBuffer();
}
console.log('PASS existing memory photos and songs are verified and support range loading');
