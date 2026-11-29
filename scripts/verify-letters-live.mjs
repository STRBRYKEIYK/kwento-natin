import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { LETTERS, BOARD_PHOTO, LETTER_PARAGRAPHS } from '../src/pages/lettersData.js';
import { mediaUrl } from '../functions/src/shared/media.js';

const directory = '.firebase-hosting/main/assets';
const files = await readdir(directory);
const storyFile = files.find(name => /^LettersPage-.*\.js$/.test(name));
const cssFile = files.find(name => /^LettersPage-.*\.css$/.test(name));
const libraryFile = files.find(name => /^LibraryPage-.*\.js$/.test(name));
assert.ok(storyFile && cssFile && libraryFile, 'Missing built letters or Library assets');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, `HTTP ${response.status}: ${url}`);
  return { bytes: Buffer.from(await response.arrayBuffer()), type: response.headers.get('content-type') || '' };
}

for (const host of ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app']) {
  const page = await get(`${host}/letters`);
  const html = page.bytes.toString('utf8');
  assert.ok(html.includes('<title>11:11 PM · THE LETTERS I NEVER PUT AWAY</title>'), 'Wrong invitation title');
  assert.ok(html.includes(mediaUrl(BOARD_PHOTO).replaceAll('&', '&amp;')), 'Missing real corkboard preview');
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entryPath, 'No application entry');
  const entry = await get(new URL(entryPath, host));
  assert.ok(entry.bytes.toString('utf8').includes(storyFile), 'Entry does not load the verified letters page');
  assert.match(entry.bytes.toString('utf8'), /path\s*:\s*["'`]\/letters["'`]/);
  const downloaded = {};
  for (const file of [storyFile, cssFile, libraryFile]) {
    const result = await get(`${host}/assets/${file}`);
    assert.match(result.type, file.endsWith('.css') ? /text\/css/ : /javascript/);
    assert.equal(sha(result.bytes), sha(await readFile(`${directory}/${file}`)), `Live bytes differ: ${file}`);
    downloaded[file] = result.bytes.toString('utf8');
  }
  const story = downloaded[storyFile];
  for (const paragraph of LETTER_PARAGRAPHS) assert.ok(story.includes(paragraph), 'A supplied message paragraph is missing');
  const paths = [BOARD_PHOTO, ...LETTERS.flatMap(letter => [letter.closed, letter.back, ...letter.stages].filter(Boolean))];
  for (const path of paths) assert.ok(story.includes(mediaUrl(path)), `Letter photo is not connected: ${path}`);
  assert.ok(downloaded[libraryFile].includes('/letters') && downloaded[libraryFile].includes('The Letters I Never Put Away'), 'SULAT entry is missing');
  console.log(`PASS ${host}/letters — invitation, route, SULAT entry, all message paragraphs, nine photo references and matching JS/CSS`);
}
