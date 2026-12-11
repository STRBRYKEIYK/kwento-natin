import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { SEED_RECIPES, FINAL_DEDICATION } from '../src/pages/recipeBookData.js';

const directory = '.firebase-hosting/main/assets';
const files = await readdir(directory);
const bundles = [/^LutongPagmamahalPage-.*\.js$/, /^LutongPagmamahalPage-.*\.css$/, /^libraryData-.*\.js$/].map(pattern => files.find(file => pattern.test(file)));
assert.ok(bundles.every(Boolean), 'Missing recipe book or library bundle');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, `HTTP ${response.status}: ${new URL(url).pathname}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
}
for (const host of ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app']) {
  for (const suffix of ['', '/']) {
    const { bytes } = await get(`${host}/lutong-pagmamahal${suffix}`);
    const html = bytes.toString('utf8');
    assert.ok(html.includes('<title>11:11 PM · LUTONG MAY PAGMAMAHAL — CHICO & CHICA</title>'));
    assert.ok(html.includes('noindex,nofollow,noarchive'));
    assert.ok(!html.includes('content="undefined"'));
    const script = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
    assert.ok(script);
    const entry = await get(new URL(script, host));
    assert.ok(entry.bytes.toString('utf8').includes(bundles[0]), 'Entry does not reference current recipe book');
  }
  const downloaded = {};
  for (const file of bundles) {
    const result = await get(`${host}/assets/${file}`);
    assert.match(result.type, file.endsWith('.css') ? /text\/css/ : /javascript/);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/${file}`)), `Live bytes differ: ${file}`);
    downloaded[file] = result.bytes.toString('utf8');
  }
  for (const recipe of SEED_RECIPES) assert.ok(downloaded[bundles[0]].includes(recipe.title), `Missing chapter: ${recipe.id}`);
  for (const paragraph of FINAL_DEDICATION) assert.ok(downloaded[bundles[0]].includes(paragraph), 'Missing dedication paragraph');
  assert.ok(downloaded[bundles[2]].includes('/lutong-pagmamahal'), 'Missing library entry');
  const cover = await get(`${host}/menu/img/lutong-pagmamahal.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile('.firebase-hosting/main/menu/img/lutong-pagmamahal.svg')));
  console.log(`PASS ${host}/lutong-pagmamahal/ — exact deployed bundles, route, library, 13 chapters, dedication and cover`);
}
for (const recipe of SEED_RECIPES) {
  for (const photo of recipe.photos) {
    const response = await fetch(photo.url, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /image\/jpeg/);
  }
  if (recipe.videoUrl) {
    const response = await fetch(recipe.videoUrl, { headers: { Range: 'bytes=0-255' }, signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 206);
    assert.match(response.headers.get('content-type'), /video\/mp4/);
    await response.arrayBuffer();
  }
}
console.log('PASS six authentic photos and both supplied videos remain available from Firebase Storage');
for (const name of ['chico-message', 'appreciation']) {
  const response = await fetch(`https://chica.keicodes.dev/assets/lutong-pagmamahal/${name}.mp4`, { headers: { Range: 'bytes=0-255' }, signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 206, 'Deployed media API must resolve the new video alias');
  assert.match(response.headers.get('content-type'), /video\/mp4/);
  await response.arrayBuffer();
}
console.log('PASS deployed media API resolves both new video aliases');
