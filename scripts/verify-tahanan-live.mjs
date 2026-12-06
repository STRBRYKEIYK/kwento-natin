import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { TAHANAN_LETTER, TAHANAN_LAMP_STATES } from '../src/pages/tahananData.js';

const directory = '.firebase-hosting/main';
const files = await readdir(`${directory}/assets`);
const patterns = [/^TahananPage-.*\.js$/, /^TahananPage-.*\.css$/, /^libraryData-.*\.js$/, /^LibraryPage-.*\.js$/];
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
  for (const file of artifacts) {
    const result = await get(`${host}/assets/${file}`);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/assets/${file}`)), `Live mismatch: ${file}`);
    bundles[file] = result.bytes.toString('utf8');
  }
  const page = bundles[artifacts[0]];
  for (const paragraph of TAHANAN_LETTER) assert.ok(page.includes(paragraph), 'Missing letter paragraph');
  for (const state of TAHANAN_LAMP_STATES) assert.ok(page.includes(state.body), 'Missing evening note');
  assert.ok(bundles[artifacts[2]].includes('/tahanan'));
  assert.ok(!/chat\.txt|chat\.md|<image omitted>|<video omitted>/.test(page));
  const cover = await get(`${host}/menu/img/tahanan.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile('public/menu/img/tahanan.svg')));
  console.log(`PASS ${host}/tahanan/ — current route, JS/CSS hashes, complete letter, three notes, library and cover`);
}
