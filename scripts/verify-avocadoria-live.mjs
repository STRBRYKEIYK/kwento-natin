import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { AVOCADORIA_PHOTOS } from '../src/pages/avocadoriaData.js';
import { mediaUrl, mediaObject } from '../functions/src/shared/media.js';
const directory = '.firebase-hosting/main';
const bundles = await readdir(`${directory}/assets`);
const names = [/^AvocadoriaPage-.*\.js$/, /^AvocadoriaPage-.*\.css$/, /^AvocadoriaModel-.*\.js$/, /^LibraryPage-.*\.js$/].map(pattern => bundles.find(name => pattern.test(name)));
assert.ok(names.every(Boolean), 'Missing Avocadoria or library bundles');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const files = ['avocadoria/index.html', 'models/avocadoria.glb', 'menu/img/avocadoria.svg', ...names.map(name => `assets/${name}`)];
for (const photo of AVOCADORIA_PHOTOS) {
  const response = await fetch(mediaUrl(photo.src), {signal:AbortSignal.timeout(30000)});
  assert.equal(response.status,200,`Photo unavailable: ${photo.id}`);
  assert.match(response.headers.get('content-type') || '', /image\/jpeg/);
  const bytes = Buffer.from(await response.arrayBuffer());
  const object = mediaObject(photo.src);
  assert.equal(bytes.length,object.bytes);
  assert.equal(createHash('md5').update(bytes).digest('base64'),object.md5);
}
for (const host of ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app']) {
  for (const file of files) {
    const response = await fetch(`${host}/${file}`, {signal:AbortSignal.timeout(60000)});
    assert.equal(response.status,200,`${host}/${file}`);
    const live = Buffer.from(await response.arrayBuffer());
    assert.equal(sha(live),sha(await readFile(`${directory}/${file}`)),`Live bytes differ: ${file}`);
  }
  for (const route of ['/avocadoria','/avocadoria/']) {
    const response = await fetch(host + route, {signal:AbortSignal.timeout(30000)});
    assert.equal(response.status,200);
    const html = await response.text();
    assert.ok(html.includes('<title>11:11 · AVOCADORIA — ANG LASA NG PAG-ALALA</title>'));
    assert.match(html, /<meta name="description" content="ISANG LATA, APAT NA SURPRISE DELIVERY/);
    assert.match(html, /<meta property="og:description" content="ISANG LATA, APAT NA SURPRISE DELIVERY/);
    assert.ok(!html.includes('content="undefined"'));
    const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
    assert.ok(entryPath);
    const entry = await fetch(new URL(entryPath,host)).then(response=>response.text());
    assert.ok(entry.includes(names[0]),'Route must reference tested page bundle');
  }
  console.log(`PASS ${host}/avocadoria/ — route, preview, model, cover, page, styles and library match verified build`);
}
