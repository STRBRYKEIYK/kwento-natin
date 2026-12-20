import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

const sourceTargets = [
  'src/ukay-ukay',
  'src/pages/UkayUkayPage.jsx',
  'src/pages/UkayUkayPage.css',
  'public/menu/img/ukay-ukay.svg',
];
const roots = process.argv.includes('--build') ? ['.firebase-hosting/main'] : sourceTargets;

const forbiddenPatterns = [
  /Ang_Ukay_Ukay_ni_Chico_1111\.zip/i,
  /chat\(\d+\)/i,
  /0995|995\s*235\s*1545/,
  /14\.551345|121\.1887866/,
  /\bnebulizer\b/i,
  /\bdinudugo\b/i,
  /\bfortuner\b/i,
  /\bhospital\b|\bospital\b/i,
  /\bnag-away\b/i,
  /\bgoogle-analytics\b|\bgtag\b|\bfbq\b/i,
];

async function* walk(target) {
  let entries;
  try {
    entries = await readdir(target, { withFileTypes: true });
  } catch (err) {
    if (err.code === 'ENOTDIR') {
      yield target;
      return;
    }
    throw err;
  }
  for (const entry of entries) {
    const child = join(target, entry.name);
    if (entry.isDirectory()) yield* walk(child);
    else yield child;
  }
}

let count = 0;
for (const root of roots) {
  for await (const file of walk(root)) {
    const name = basename(file);
    assert.ok(
      !/^chat(?: \(\d+\))?\.(?:txt|md)$/i.test(name) && !/Ukay_Ukay.*\.zip$/i.test(name),
      `Raw source artifact found: ${file}`,
    );
    if (!/\.(?:html|jsx?|css|json|svg|txt)$/i.test(file)) continue;
    const text = await readFile(file, 'utf8');
    // For full hosting build scans, focus strict personal/conflict markers only on ukay-ukay chunks & route HTML.
    if (process.argv.includes('--build') && !/ukay-ukay|UkayUkay/i.test(file)) continue;
    for (const pattern of forbiddenPatterns) {
      assert.ok(!pattern.test(text), `Forbidden pattern ${pattern} matched in ${file}`);
    }
    count++;
  }
}

console.log(`PASS ukay-ukay privacy scan (${process.argv.includes('--build') ? 'build' : 'source'}): ${count} files clean.`);
