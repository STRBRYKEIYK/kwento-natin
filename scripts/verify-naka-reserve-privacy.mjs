import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join, basename } from 'node:path';

// Source booking credentials are supplied only through a local environment value;
// neither the credentials nor the raw evidence is copied into tracked files.
const forbidden = (process.env.RESERVE_PRIVATE_MARKERS || '').split('|').filter(Boolean);
const added = ['src/naka-reserve', 'src/pages/NakaReservePage.jsx', 'src/pages/NakaReserveScene.jsx', 'src/pages/NakaReservePage.css', 'public/menu/img/naka-reserve-sayo.svg'];
const roots = process.argv.includes('--build') ? ['.firebase-hosting/main'] : added;
async function* walk(path) {
  let entries;
  try { entries = await readdir(path, { withFileTypes: true }); }
  catch (error) { if (error.code === 'ENOTDIR') { yield path; return; } throw error; }
  for (const entry of entries) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) yield* walk(child); else yield child;
  }
}
let count = 0;
for (const root of roots) for await (const file of walk(root)) {
  assert.ok(!/2027_52674|Naka_Reserve_Sayo_1111_Master_Implementation|screencapture-smcinema/i.test(basename(file)), 'Raw evidence was included');
  if (!/\.(?:html|jsx?|css|json|svg|txt|map)$/i.test(file)) continue;
  const content = await readFile(file, 'utf8');
  for (const marker of forbidden) assert.ok(!content.includes(marker), `A private source identifier was found in ${file}`);
  if (!process.argv.includes('--build')) {
    assert.ok(!/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(content), `Email address in ${file}`);
    assert.ok(!/booking\s*(?:id|number)|confirmation\s*number|invoice\s*(?:id|number)|data:image/i.test(content), `Unexpected booking evidence in ${file}`);
  }
  count++;
}
console.log(`PASS privacy scan: ${count} text artifacts; no raw evidence or supplied private identifiers`);
