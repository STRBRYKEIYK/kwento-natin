import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PHOTOBOOTH_LETTER, PHOTOBOOTH_MEMORY } from '../src/pages/photoboothData.js';
import { PHOTOBOOTH_STORY } from '../src/pages/photoboothStory.js';

const directory = '.firebase-hosting/main/assets';
const files = await readdir(directory);
const pageFiles = [/^PhotoboothPage-.*\.js$/, /^PhotoboothPage-.*\.css$/, /^LibraryPage-.*\.js$/].map(pattern => files.find(file => pattern.test(file)));
assert.ok(pageFiles.every(Boolean), 'Missing page or library bundle');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, `HTTP ${response.status}: ${url}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
}
for (const host of ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app']) {
  const page = await get(`${host}/photobooth`);
  const html = page.bytes.toString('utf8');
  assert.ok(html.includes('<title>11:11 PM · OUR LOVE BEYOND THE FRAMES</title>'));
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath);
  const entry = await get(new URL(entryPath, host));
  assert.ok(entry.bytes.toString('utf8').includes(pageFiles[0]));
  assert.match(entry.bytes.toString('utf8'), /path\s*:\s*["'`]\/photobooth["'`]/);
  const downloaded = {};
  for (const file of pageFiles) {
    const result = await get(`${host}/assets/${file}`);
    assert.match(result.type, file.endsWith('.css') ? /text\/css/ : /javascript/);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/${file}`)), `Live bytes differ: ${file}`);
    downloaded[file] = result.bytes.toString('utf8');
  }
  for (const paragraph of PHOTOBOOTH_LETTER) assert.ok(downloaded[pageFiles[0]].includes(paragraph), 'Missing full message paragraph');
  for (const chapter of PHOTOBOOTH_STORY) {
    assert.ok(downloaded[pageFiles[0]].includes(chapter.title), 'Missing date chapter title');
    assert.ok(downloaded[pageFiles[0]].includes(chapter.body), 'Missing date story paragraph');
  }
  assert.ok(downloaded[pageFiles[0]].includes(PHOTOBOOTH_MEMORY.quote), 'Missing grounded October 29 memory');
  assert.ok(downloaded[pageFiles[2]].includes('/photobooth'), 'Missing library entry');
  const cover = await get(`${host}/menu/img/photobooth.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile('.firebase-hosting/main/menu/img/photobooth.svg')));
  console.log(`PASS ${host}/photobooth — matching route, library, invitation, full letter, memory, JS, CSS and cover`);
}
