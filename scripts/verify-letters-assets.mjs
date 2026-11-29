import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { LETTERS, BOARD_PHOTO } from '../src/pages/lettersData.js';
import { catalog, mediaUrl } from '../functions/src/shared/media.js';

const paths = [BOARD_PHOTO, ...LETTERS.flatMap(letter => [letter.closed, letter.back, ...letter.stages].filter(Boolean))];
assert.equal(new Set(paths).size, 9, 'All nine supplied photos must have distinct paths');
for (const path of paths) {
  const sha = catalog.paths[path];
  assert.ok(sha && catalog.objects[sha]?.verified, `Missing verified media: ${path}`);
  const response = await fetch(mediaUrl(path));
  assert.ok(response.ok, `Media response ${response.status}: ${path}`);
  assert.match(response.headers.get('content-type') || '', /^image\/jpeg/);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(createHash('sha256').update(bytes).digest('hex'), sha, `Original image changed: ${path}`);
  console.log(`PASS original photo ${path}`);
}
if (process.argv.includes('--build')) {
  const html = await readFile('.firebase-hosting/main/letters/index.html', 'utf8');
  assert.ok(html.includes('<title>11:11 PM · THE LETTERS I NEVER PUT AWAY</title>'), 'Missing letters invitation');
  assert.ok(html.includes(mediaUrl(BOARD_PHOTO).replaceAll('&', '&amp;')), 'Preview must use the real corkboard photo');
  console.log('PASS built letters invitation and corkboard preview');
}
