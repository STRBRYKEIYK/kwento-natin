import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { FOURTH_CHAPTERS, FOURTH_LETTER, FOURTH_PHOTOS } from '../src/pages/fourthMonthsaryData.js';
import { mediaUrl, mediaObject } from '../functions/src/shared/media.js';

const directory = '.firebase-hosting/main/assets';
const files = await readdir(directory);
const patterns = [/^FourthMonthsaryPage-.*\.js$/, /^FourthMonthsaryPage-.*\.css$/, /^LibraryPage-.*\.js$/, /^libraryData-.*\.js$/];
const artifacts = patterns.map(pattern => files.find(file => pattern.test(file)));
assert.ok(artifacts.every(Boolean), 'Missing monthsary or library artifact');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function get(url, headers) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(45000) });
  assert.ok(response.status === 200 || (headers?.Range && response.status === 206), `HTTP ${response.status}: ${url}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
}
for (const host of ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app']) {
  const html = (await get(`${host}/four-months/`)).bytes.toString('utf8');
  assert.ok(html.includes('<title>12:12 AM · FOUR MONTHS, A THOUSAND LITTLE THINGS</title>'));
  assert.ok(html.includes('noindex,nofollow,noarchive'));
  assert.ok(!html.includes('content="undefined"'));
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath);
  const entry = (await get(new URL(entryPath, host))).bytes.toString('utf8');
  assert.ok(entry.includes(artifacts[0]));
  assert.match(entry, /path\s*:\s*["'`]\/four-months["'`]/);
  let code = '';
  for (const file of artifacts) {
    const result = await get(`${host}/assets/${file}`);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/${file}`)), `Live mismatch: ${file}`);
    code += result.bytes.toString('utf8');
  }
  // Vite may put shared data in a dedicated chunk or inline it into the page.
  for (const file of files.filter(file => /^fourthMonthsaryData-.*\.js$/.test(file))) {
    const result = await get(`${host}/assets/${file}`);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/${file}`)));
    code += result.bytes.toString('utf8');
  }
  for (const paragraph of FOURTH_LETTER) assert.ok(code.includes(paragraph), 'Missing letter paragraph');
  for (const chapter of FOURTH_CHAPTERS) {
    assert.ok(code.includes(chapter.title), 'Missing monthly highlights');
    for (const song of chapter.songs) assert.ok(code.includes(song.title), 'Missing monthly song');
    for (const memory of chapter.memories) if (memory.quote) assert.ok(code.replaceAll('\\"', '"').replaceAll("\\'", "'").includes(memory.quote.text), `Missing Chica quote ${memory.id}`);
  }
  const cover = await get(`${host}/menu/img/fourth-monthsary.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile('public/menu/img/fourth-monthsary.svg')));
  assert.equal((await fetch(`${host}/date/api/keepsake/angkutob`,{signal:AbortSignal.timeout(30000)})).status,401,'Existing private keepsake must remain authenticated');
  console.log(`PASS ${host}/four-months/ — route, deployed JS/CSS hashes, full letter, five months, songs, cover and existing privacy boundary`);
}
const imageSources = new Set([...FOURTH_PHOTOS.map(p=>p.src), ...FOURTH_CHAPTERS.flatMap(c=>c.photos.map(p=>p.src)), ...FOURTH_CHAPTERS.flatMap(c=>c.memories.filter(m=>m.image).map(m=>m.image))]);
for (const src of imageSources) {
  const item = mediaObject(src);
  assert.ok(item?.verified, 'Unverified photo');
  const result = await get(mediaUrl(src));
  assert.match(result.type, /image\/jpeg/);
  assert.equal(createHash('md5').update(result.bytes).digest('base64'), item.md5, 'Photo differs from original');
}
for(const src of new Set(FOURTH_CHAPTERS.flatMap(c=>c.songs.map(s=>s.src)))) {
  const result=await get(mediaUrl(src),{Range:'bytes=0-63'});
  assert.match(result.type,/audio\//);
}
console.log(`PASS ${imageSources.size} original photos verified by hash and all monthly recordings reachable`);
