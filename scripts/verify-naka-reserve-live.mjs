import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { SCENES, LETTER_PARAGRAPHS } from '../src/naka-reserve/content.js';

const root = '.firebase-hosting/main';
const files = await readdir(`${root}/assets`);
const names = [/^NakaReservePage-.*\.js$/, /^NakaReservePage-.*\.css$/, /^LibraryPage-.*\.js$/, /^libraryData-.*\.js$/]
  .map(pattern => files.find(file => pattern.test(file)));
assert.ok(names.every(Boolean), 'Missing story, stylesheet or library build');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fetchBytes = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, `${url}: HTTP ${response.status}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
};
const hosts = process.env.RESERVE_VERIFY_HOST ? [process.env.RESERVE_VERIFY_HOST] : [
  'https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app',
];
for (const host of hosts) {
  const { bytes } = await fetchBytes(`${host}/naka-reserve-sayo/`);
  const html = bytes.toString();
  assert.ok(html.includes("<title>Naka-Reserve Sa'yo.</title>"), 'Wrong social preview title');
  assert.ok(html.includes('noindex,nofollow,noarchive'));
  assert.ok(html.includes('no-referrer'));
  assert.ok(!/G1|G2|Marikina|2:45|undefined/.test(html), 'Preview contains private event details or invalid metadata');
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath);
  const entry = await fetchBytes(new URL(entryPath, host));
  assert.ok(entry.bytes.toString().includes(names[0]), 'Entry does not load the new route');
  const downloaded = [];
  for (const name of names) {
    const asset = await fetchBytes(`${host}/assets/${name}`);
    assert.match(asset.type, name.endsWith('.css') ? /text\/css/ : /javascript/);
    assert.equal(sha(asset.bytes), sha(await readFile(`${root}/assets/${name}`)), `Release mismatch: ${name}`);
    downloaded.push(asset.bytes.toString());
  }
  const story = downloaded[0];
  for (const paragraph of LETTER_PARAGRAPHS) assert.ok(story.includes(paragraph), 'Missing final letter paragraph');
  for (const scene of SCENES) for (const message of scene.messages) {
    assert.ok(story.includes(message.text), `Missing authentic message in ${scene.id}`);
  }
  for (const fact of ['G1', 'G2', 'SM City Marikina', 'Cinema 4', '2:45 PM']) assert.ok(story.includes(fact));
  assert.ok(downloaded.slice(2).join('\n').includes('/naka-reserve-sayo'));
  const cover = await fetchBytes(`${host}/menu/img/naka-reserve-sayo.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile(`${root}/menu/img/naka-reserve-sayo.svg`)));
  const audio = await fetch(new URL('/second/assets/long-drive.mp3', host), { method: 'HEAD', signal: AbortSignal.timeout(30000) });
  assert.equal(audio.status, 200);
  assert.match(audio.headers.get('content-type') || '', /audio\//);
  console.log(`PASS ${host}/naka-reserve-sayo/ — metadata, deployed asset hashes, full story and letter, library, cover, audio`);
}
