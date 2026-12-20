import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';

const root = '.firebase-hosting/main';
const assets = await readdir(`${root}/assets`);
const names = [
  /^UkayUkayPage-.*\.js$/,
  /^UkayUkayPage-.*\.css$/,
  /^LibraryPage-.*\.js$/,
  /^libraryData-.*\.js$/,
].map(pattern => assets.find(file => pattern.test(file)));
assert.ok(names.every(Boolean), 'Missing built ukay-ukay or library chunks');

const webpAssets = [
  'scenes/ukay-ukay-wardrobe.webp',
  'scenes/ukay-ukay-top-navy.webp',
  'scenes/ukay-ukay-top-cream.webp',
  'scenes/ukay-ukay-top-mocha.webp',
  'scenes/ukay-ukay-top-olive.webp',
  'scenes/ukay-ukay-top-sage-polo.webp',
  'scenes/ukay-ukay-top-forest.webp',
  'scenes/ukay-ukay-bottom-taupe.webp',
  'scenes/ukay-ukay-bottom-denim.webp',
  'scenes/ukay-ukay-bottom-dark.webp',
  'scenes/ukay-ukay-bottom-ivory.webp',
  'scenes/ukay-ukay-shoe-white.webp',
  'scenes/ukay-ukay-shoe-brown.webp',
  'scenes/ukay-ukay-shoe-black.webp',
  'scenes/ukay-ukay-pocket-letter.webp',
  'scenes/ukay-ukay-chica-green-white.webp',
];

const chicaSvgAssets = [
  'scenes/ukay-ukay-chica-green-tee.svg',
  'scenes/ukay-ukay-chica-dress.svg',
  'scenes/ukay-ukay-chica-cardigan.svg',
  'scenes/ukay-ukay-chica-blouse.svg',
  'scenes/ukay-ukay-chica-navy-knit.svg',
  'scenes/ukay-ukay-chica-skirt-ivory.svg',
  'scenes/ukay-ukay-chica-pants-ivory.svg',
  'scenes/ukay-ukay-chica-jeans.svg',
  'scenes/ukay-ukay-chica-skirt-mocha.svg',
  'scenes/ukay-ukay-chica-ballet.svg',
  'scenes/ukay-ukay-chica-maryjanes.svg',
  'scenes/ukay-ukay-chica-tote.svg',
];

const sha = buf => createHash('sha256').update(buf).digest('hex');
async function fetchBytes(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  assert.equal(res.status, 200, `${url}: HTTP ${res.status}`);
  return {
    bytes: Buffer.from(await res.arrayBuffer()),
    type: res.headers.get('content-type') || '',
  };
}

const hosts = process.env.UKAY_VERIFY_HOST
  ? [process.env.UKAY_VERIFY_HOST]
  : ['https://chica.keicodes.dev', 'https://chica-keicodes-dev.web.app'];

for (const host of hosts) {
  const route = await fetchBytes(`${host}/ukay-ukay/`);
  const html = route.bytes.toString('utf8');
  assert.ok(html.includes('<title>Ang Ukay-Ukay ni Chico • 11:11</title>'));
  assert.ok(html.includes('noindex,nofollow,noarchive'));
  assert.ok(html.includes('no-referrer'));
  assert.ok(!/MANYOK|May nakatago pala sa pocket|content="undefined"/i.test(html));

  const entrySrc = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/)?.[1];
  assert.ok(entrySrc, 'Missing entry script');
  const entry = await fetchBytes(new URL(entrySrc, host));
  assert.ok(entry.bytes.toString('utf8').includes(names[0]), 'Entry does not reference UkayUkayPage');

  for (const name of names) {
    const file = await fetchBytes(`${host}/assets/${name}`);
    assert.match(file.type, name.endsWith('.css') ? /text\/css/ : /javascript/);
    assert.equal(sha(file.bytes), sha(await readFile(`${root}/assets/${name}`)), `Hash mismatch: ${name}`);
  }

  const cover = await fetchBytes(`${host}/menu/img/ukay-ukay.svg`);
  assert.match(cover.type, /image\/svg\+xml/);
  assert.equal(sha(cover.bytes), sha(await readFile(`${root}/menu/img/ukay-ukay.svg`)));

  for (const rel of webpAssets) {
    const img = await fetchBytes(`${host}/${rel}`);
    assert.match(img.type, /image\/webp/, `Unexpected content-type for ${rel}: ${img.type}`);
    assert.equal(sha(img.bytes), sha(await readFile(`${root}/${rel}`)), `Hash mismatch: ${rel}`);
  }

  for (const rel of chicaSvgAssets) {
    const svg = await fetchBytes(`${host}/${rel}`);
    assert.match(svg.type, /image\/svg\+xml/, `Unexpected content-type for ${rel}: ${svg.type}`);
    assert.equal(sha(svg.bytes), sha(await readFile(`${root}/${rel}`)), `Hash mismatch: ${rel}`);
  }

  // Earlier-route regression checks
  for (const prev of ['/', '/naka-reserve-sayo/', '/maling-caption/']) {
    const res = await fetch(`${host}${prev}`, { signal: AbortSignal.timeout(30000) });
    assert.equal(res.status, 200, `Regression check failed for ${host}${prev}: ${res.status}`);
  }

  console.log(`PASS ${host}/ukay-ukay/ — metadata, chunks, SVG cover, ${webpAssets.length} WebPs, ${chicaSvgAssets.length} Chica SVGs, and prior routes verified`);
}
