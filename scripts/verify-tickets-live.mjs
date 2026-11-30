import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { LETTER_PARAGRAPHS, STORY_CHAPTERS } from '../src/pages/ticketsData.js';

const directory = '.firebase-hosting/main/assets';
const files = await readdir(directory);
const pageFiles = [/^TicketsPage-.*\.js$/, /^TicketsPage-.*\.css$/, /^LibraryPage-.*\.js$/].map(pattern => files.find(file => pattern.test(file)));
assert.ok(pageFiles.every(Boolean), 'Missing ticket page or library bundle');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, `HTTP ${response.status}: ${url}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
}

for (const host of ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app']) {
  const page = await get(`${host}/tickets`);
  const html = page.bytes.toString('utf8');
  assert.ok(html.includes('<title>11:11 PM · TWO TICKETS, ONE LOVE STORY</title>'), 'Wrong invitation title');
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath, 'Missing application entry');
  const entry = await get(new URL(entryPath, host));
  assert.ok(entry.bytes.toString('utf8').includes(pageFiles[0]), 'Entry does not load the ticket page');
  assert.match(entry.bytes.toString('utf8'), /path\s*:\s*["'`]\/tickets["'`]/);
  const downloaded = {};
  for (const file of pageFiles) {
    const result = await get(`${host}/assets/${file}`);
    assert.match(result.type, file.endsWith('.css') ? /text\/css/ : /javascript/);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/${file}`)), `Live bytes differ: ${file}`);
    downloaded[file] = result.bytes.toString('utf8');
  }
  for (const paragraph of LETTER_PARAGRAPHS) assert.ok(downloaded[pageFiles[0]].includes(paragraph), 'Missing message paragraph');
  for (const chapter of STORY_CHAPTERS) assert.ok(downloaded[pageFiles[0]].includes(chapter.body), 'Missing story chapter');
  for (const fact of ['12:30 PM', 'E-7', 'E-8', 'Spider-Man: BND']) assert.ok(downloaded[pageFiles[0]].includes(fact), `Missing ticket detail: ${fact}`);
  assert.ok(downloaded[pageFiles[2]].includes('/tickets') && downloaded[pageFiles[2]].includes('Two Tickets, One Love Story'), 'Missing library entry');
  const cover = await get(`${host}/menu/img/tickets.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile('.firebase-hosting/main/menu/img/tickets.svg')));
  console.log(`PASS ${host}/tickets — route, library, ticket details, all story chapters, full letter, and matching JS/CSS/cover`);
}
