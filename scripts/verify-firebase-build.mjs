import assert from 'node:assert/strict';
import { access, readFile, readdir, stat } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { catalog, mediaUrl } from '../functions/src/shared/media.js';

const root = resolve('.firebase-hosting');
const manifest = JSON.parse(await readFile('firebase.sources.json', 'utf8'));
const config = JSON.parse(await readFile('firebase.json', 'utf8'));
const required = ['index.html', 'one-minute-eleven-memories/index.html', 'date/index.html', 'date/places.json', 'date/five/index.html', '555/index.html', 'vouchers/index.html', 'second/index.html', 'ilychicaaa/index.html', 'ilychicaaa-original/index.html', 'oras/messages.json'];
required.push('tabi/index.html', 'models/chica-y-chico.glb');
required.push('pangako/index.html', 'models/pangako-ring.glb', 'menu/img/pangako.svg');
required.push('biyahe/index.html', 'models/biyahe-scooter.glb', 'menu/img/biyahe.svg');
required.push('scenes/biyahe-ride-realistic.png');
required.push('scenes/biyahe-stop-realistic.png');
required.push('kwintas/index.html', 'models/kwintas.glb', 'menu/img/kwintas.svg');
required.push('letters/index.html');
required.push('tickets/index.html', 'menu/img/tickets.svg');
required.push('avocadoria/index.html', 'models/avocadoria.glb', 'menu/img/avocadoria.svg');
required.push('sidebyside/index.html', 'menu/img/sidebyside.svg');
required.push('gantsilyo/index.html', 'models/gantsilyo.glb', 'menu/img/gantsilyo.svg');
required.push('four-months/index.html', 'menu/img/fourth-monthsary.svg');
required.push('tahanan/index.html', 'menu/img/tahanan.svg');
required.push('family-bible/index.html', 'menu/img/family-bible.svg');
required.push('unfinished-list/index.html', 'menu/img/unfinished-list.svg');
required.push('sa-wakas/index.html', 'menu/img/sa-wakas.svg');
required.push('lutong-pagmamahal/index.html', 'menu/img/lutong-pagmamahal.svg');
required.push('kabisado/index.html', 'menu/img/kabisado.svg');
required.push('may-ilaw/index.html', 'menu/img/may-ilaw.svg', 'scenes/may-ilaw-arrival.jpg', 'scenes/may-ilaw-doorway.jpg', 'scenes/may-ilaw-kitchen.jpg', 'scenes/may-ilaw-terrace.jpg', 'scenes/may-ilaw-warm-light.jpg');
required.push('care-package/index.html', 'menu/img/care-package.svg');
required.push('musubi/index.html', 'menu/img/musubi.svg');
required.push('dito-lang-ako/index.html', 'menu/img/dito-lang-ako.svg', 'scenes/dito-lang-ako-door.jpg', 'scenes/dito-lang-ako-room.jpg', 'scenes/dito-lang-ako-window.jpg');
required.push('doomsday-date/index.html', 'menu/img/doomsday-date.svg', 'scenes/doomsday-official-poster.jpg', 'scenes/doomsday-backdrop.jpg', 'scenes/doomsday-marquee.jpg');
required.push('pahinga-muna/index.html', 'menu/img/pahinga-muna.svg');
required.push('maling-caption/index.html', 'menu/img/maling-caption.svg');
required.push('naka-reserve-sayo/index.html', 'menu/img/naka-reserve-sayo.svg');
const ukayUkayAssets = [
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
  'scenes/ukay-ukay-chica-green-tee.webp',
  'scenes/ukay-ukay-chica-dress.webp',
  'scenes/ukay-ukay-chica-cardigan.webp',
  'scenes/ukay-ukay-chica-blouse.webp',
  'scenes/ukay-ukay-chica-navy-knit.webp',
  'scenes/ukay-ukay-chica-skirt-ivory.webp',
  'scenes/ukay-ukay-chica-pants-ivory.webp',
  'scenes/ukay-ukay-chica-jeans.webp',
  'scenes/ukay-ukay-chica-skirt-mocha.webp',
  'scenes/ukay-ukay-chica-sneakers.webp',
  'scenes/ukay-ukay-chica-ballet.webp',
  'scenes/ukay-ukay-chica-maryjanes.webp',
  'scenes/ukay-ukay-chica-tote.webp',
  'scenes/ukay-ukay-doomsday-chico-classic-polo.webp',
  'scenes/ukay-ukay-doomsday-chico-linen.webp',
  'scenes/ukay-ukay-doomsday-chico-mandarin.webp',
  'scenes/ukay-ukay-doomsday-chico-knit-polo.webp',
  'scenes/ukay-ukay-doomsday-chico-corduroy.webp',
  'scenes/ukay-ukay-doomsday-chica-classic-polo.webp',
  'scenes/ukay-ukay-doomsday-chica-linen.webp',
  'scenes/ukay-ukay-doomsday-chica-mandarin.webp',
  'scenes/ukay-ukay-doomsday-chica-knit-polo.webp',
  'scenes/ukay-ukay-doomsday-chica-corduroy.webp',
];
const doomsdayClockAssets = [
  'scenes/doomsday-clock/classic-doom-concept-poster.webp',
  'scenes/doomsday-clock/classic-metal-surface.webp',
  'scenes/doomsday-clock/doomsday-clock-hero.webp',
  'scenes/doomsday-clock/doomsday-clock-mobile.webp',
  'scenes/doomsday-clock/god-emperor-clock-hero.webp',
  'scenes/doomsday-clock/god-emperor-clock-mobile.webp',
  'scenes/doomsday-clock/god-emperor-doom-concept-poster.webp',
  'scenes/doomsday-clock/imperial-metal-surface.webp',
  'scenes/doomsday-clock/midnight-convergence-mobile.webp',
  'scenes/doomsday-clock/midnight-convergence.webp',
  'scenes/doomsday-clock/our-journey-cityscape-mobile.webp',
  'scenes/doomsday-clock/our-journey-cityscape.webp',
  'scenes/doomsday-clock/two-reserved-seats-mobile.webp',
  'scenes/doomsday-clock/two-reserved-seats.webp',
];
const boundTogetherAssets = [
  'scenes/bound-together/matthew-cutout.webp',
  'scenes/bound-together/matthew-angle.webp',
  'scenes/bound-together/philippians-cutout.webp',
  'scenes/bound-together/philippians-angle.webp',
  'scenes/bound-together/both-wood-editorial.webp',
  'scenes/bound-together/original-photo-1.webp',
  'scenes/bound-together/original-photo-2.webp',
  'scenes/bound-together/future-prayer-lamp.webp',
  'scenes/bound-together/future-home-morning.webp',
  'scenes/bound-together/future-hands-dusk.webp',
];
const littleThingsAssets = [
  'scenes/little-things/keepsake-oatmeal.webp',
  'scenes/little-things/real-grab-pasta-bag.webp',
  'scenes/little-things/real-chicobara-pasta-boxes.webp',
  'scenes/little-things/real-chicobara-bag.webp',
  'scenes/little-things/real-birthday-card-open.webp',
  'scenes/little-things/real-birthday-card-tag.webp',
  'scenes/little-things/keepsake-experimental-dinner.webp',
  'scenes/little-things/suitcase-essentials.webp',
  'scenes/little-things/suitcase-sunflower-crochet.webp',
  'scenes/little-things/ilocos-roadtrip.webp',
  'scenes/little-things/farmhouse-hero.webp',
  'scenes/little-things/farmhouse-veranda.webp',
  'scenes/little-things/farmhouse-interior.webp',
  'scenes/little-things/farmhouse-garage-choco.webp',
];
const ourLittleHomeAssets = [
  'scenes/our-little-home/hero-480.webp',
  'scenes/our-little-home/hero-768.webp',
  'scenes/our-little-home/hero-1200.webp',
  'scenes/our-little-home/hero-mobile-480.webp',
  'scenes/our-little-home/hero-mobile-768.webp',
  'scenes/our-little-home/hero-og.jpg',
  'scenes/our-little-home/today-chico-480.webp',
  'scenes/our-little-home/today-chico-768.webp',
  'scenes/our-little-home/today-chica-480.webp',
  'scenes/our-little-home/today-chica-768.webp',
  'scenes/our-little-home/bedroom-480.webp',
  'scenes/our-little-home/bedroom-768.webp',
  'scenes/our-little-home/bedroom-1200.webp',
  'scenes/our-little-home/kitchen-480.webp',
  'scenes/our-little-home/kitchen-768.webp',
  'scenes/our-little-home/kitchen-1200.webp',
  'scenes/our-little-home/living-480.webp',
  'scenes/our-little-home/living-768.webp',
  'scenes/our-little-home/living-1200.webp',
  'scenes/our-little-home/prayer-480.webp',
  'scenes/our-little-home/prayer-768.webp',
  'scenes/our-little-home/prayer-1200.webp',
];
required.push('ukay-ukay/index.html', 'menu/img/ukay-ukay.svg', ...ukayUkayAssets);
required.push('doomsday-clock/index.html', 'menu/img/doomsday-clock.svg', 'scenes/doomsday-clock/manila-roads.json', ...doomsdayClockAssets);
required.push('doomsday-secret/index.html', 'menu/img/doomsday-secret.svg');
required.push('bound-together/index.html', 'menu/img/bound-together.svg', 'models/matthew-19-26.glb', 'models/philippians-4-13.glb', ...boundTogetherAssets);
required.push('little-things/index.html', 'menu/img/little-things.svg', ...littleThingsAssets);
required.push('new-year-2027/index.html', 'menu/img/new-year-2027.svg');
required.push('our-little-home/index.html', 'menu/img/our-little-home.svg', ...ourLittleHomeAssets);
required.push('models/tahanan/capybara.glb', 'models/tahanan/flowers.glb', 'models/tahanan/avocadoria.glb', 'models/tahanan/manifest.json');
for (const file of required) await access(resolve(root, 'main', file));
const tahanan = await readFile(resolve(root, 'main/tahanan/index.html'), 'utf8');
assert.ok(tahanan.includes('<title>11:11 PM · TAHANAN — PARA SA AKING CHICAAAA</title>'));
assert.ok(tahanan.includes('noindex,nofollow,noarchive'));
assert.ok(!tahanan.includes('content="undefined"'));
const familyBible = await readFile(resolve(root, 'main/family-bible/index.html'), 'utf8');
assert.ok(familyBible.includes('<title>11:11 PM · ANG UNANG PAHINA NG ATING TAHANAN</title>'));
assert.ok(familyBible.includes('noindex,nofollow,noarchive'));
assert.ok(!familyBible.includes('content="undefined"'));
const unfinishedList = await readFile(resolve(root, 'main/unfinished-list/index.html'), 'utf8');
assert.ok(unfinishedList.includes('<title>11:11 PM · THE UNFINISHED LIST — CHICO & CHICA</title>'));
assert.ok(unfinishedList.includes('noindex,nofollow,noarchive'));
assert.ok(!unfinishedList.includes('content="undefined"'));
const saWakas = await readFile(resolve(root, 'main/sa-wakas/index.html'), 'utf8');
assert.ok(saWakas.includes('<title>11:11 PM · SA WAKAS — PARA SA AKING CHICAAAA</title>'));
assert.ok(saWakas.includes('noindex,nofollow,noarchive'));
assert.ok(!saWakas.includes('content="undefined"'));
const recipeBook = await readFile(resolve(root, 'main/lutong-pagmamahal/index.html'), 'utf8');
assert.ok(recipeBook.includes('<title>11:11 PM · LUTONG MAY PAGMAMAHAL — CHICO & CHICA</title>'));
assert.ok(recipeBook.includes('noindex,nofollow,noarchive'));
assert.ok(!recipeBook.includes('content="undefined"'));
const kabisado = await readFile(resolve(root, 'main/kabisado/index.html'), 'utf8');
assert.ok(kabisado.includes('<title>11:11 PM · KABISADO — SA BAWAT DETALYE MO</title>'));
assert.ok(kabisado.includes('noindex,nofollow,noarchive'));
assert.ok(!kabisado.includes('content="undefined"'));
const mayIlaw = await readFile(resolve(root, 'main/may-ilaw/index.html'), 'utf8');
assert.ok(mayIlaw.includes("<title>11:11 PM · MAY ILAW NA NAGHIHINTAY SA'YO — CHICO & CHICA</title>"));
assert.ok(mayIlaw.includes('noindex,nofollow,noarchive'));
assert.ok(!mayIlaw.includes('content="undefined"'));
const carePackage = await readFile(resolve(root, 'main/care-package/index.html'), 'utf8');
assert.ok(carePackage.includes('<title>11:11 PM · ALAGANG CHICOOO — LITTLE PACKAGES, ENDLESS LOVE</title>'));
assert.ok(carePackage.includes('noindex,nofollow,noarchive'));
assert.ok(!carePackage.includes('content="undefined"'));
const musubi = await readFile(resolve(root, 'main/musubi/index.html'), 'utf8');
assert.ok(musubi.includes('<title>11:11 PM · MUSUBI — I MISS YOUUU BIBI!!!</title>'));
assert.ok(musubi.includes('noindex,nofollow,noarchive'));
assert.ok(!musubi.includes('content="undefined"'));
const ditoLangAko = await readFile(resolve(root, 'main/dito-lang-ako/index.html'), 'utf8');
assert.ok(ditoLangAko.includes('<title>11:11 PM · DITO LANG AKO — MAY LUGAR KA PALAGI SA TABI KO</title>'));
assert.ok(ditoLangAko.includes('noindex,nofollow,noarchive'));
assert.ok(!ditoLangAko.includes('content="undefined"'));
const doomsdayDate = await readFile(resolve(root, 'main/doomsday-date/index.html'), 'utf8');
assert.ok(doomsdayDate.includes('<title>12:12 PM · AVENGERS: DOOMSDAY — MOVIE DATE NATIN</title>'));
assert.ok(doomsdayDate.includes('noindex,nofollow,noarchive'));
assert.ok(!doomsdayDate.includes('content="undefined"'));
const pahingaMuna = await readFile(resolve(root, 'main/pahinga-muna/index.html'), 'utf8');
assert.ok(pahingaMuna.includes('<title>Pahinga Muna</title>'));
assert.ok(pahingaMuna.includes('noindex,nofollow,noarchive'));
assert.ok(!pahingaMuna.includes('content="undefined"'));
const malingCaption = await readFile(resolve(root, 'main/maling-caption/index.html'), 'utf8');
assert.ok(malingCaption.includes('<title>11:11 PM · MALING CAPTION, TAMANG TAO</title>'));
assert.ok(malingCaption.includes('noindex,nofollow,noarchive'));
assert.ok(!malingCaption.includes('content="undefined"'));
assert.ok(!/CHOCOOO|REGISTERED/i.test(malingCaption), 'maling-caption static preview metadata must not spoil the CHOCOOO finale');
const nakaReserve = await readFile(resolve(root, 'main/naka-reserve-sayo/index.html'), 'utf8');
assert.ok(nakaReserve.includes("<title>Naka-Reserve Sa'yo.</title>"));
assert.ok(nakaReserve.includes('noindex,nofollow,noarchive'));
assert.ok(nakaReserve.includes('no-referrer'));
assert.ok(!/G1|G2|Marikina|2:45|content="undefined"/.test(nakaReserve), 'Reservation preview must remain generic');
const ukayUkay = await readFile(resolve(root, 'main/ukay-ukay/index.html'), 'utf8');
assert.ok(ukayUkay.includes('<title>Ang Ukay-Ukay ni Chico • 11:11</title>'));
assert.ok(ukayUkay.includes('noindex,nofollow,noarchive'));
assert.ok(ukayUkay.includes('no-referrer'));
assert.ok(!/MANYOK|May nakatago pala sa pocket|content="undefined"/i.test(ukayUkay), 'Ukay-ukay preview must remain spoiler-free');
const doomsdayClock = await readFile(resolve(root, 'main/doomsday-clock/index.html'), 'utf8');
assert.ok(doomsdayClock.includes('<title>11:11 PM · The Doomsday Clock</title>'));
assert.ok(doomsdayClock.includes('noindex,nofollow,noarchive'));
assert.ok(doomsdayClock.includes('no-referrer'));
assert.ok(!/G1|G2|Marikina|2:45|content="undefined"/.test(doomsdayClock), 'Doomsday Clock preview must remain spoiler-free');
const doomsdaySecret = await readFile(resolve(root, 'main/doomsday-secret/index.html'), 'utf8');
assert.ok(doomsdaySecret.includes('<title>11:11 PM · The Doomsday Secret</title>'));
assert.ok(doomsdaySecret.includes('noindex,nofollow,noarchive'));
assert.ok(doomsdaySecret.includes('no-referrer'));
const FORBIDDEN_RE = new RegExp(
  ['cGVuc2hvcHBl', 'ZG9vbSBkb2VzIG5vdCBiZWc=', 'bWF0Y2hpbmcgY2Fw', 'dmFyc2l0eSBjYXA=', 'd2FzaGVkX2dyZWVuX2NhcA==']
    .map(b => Buffer.from(b, 'base64').toString('utf8'))
    .join('|'),
  'i',
);
assert.ok(!FORBIDDEN_RE.test(doomsdaySecret) && !doomsdaySecret.includes('content="undefined"'), 'Doomsday Secret preview must remain spoiler-free');
const boundTogether = await readFile(resolve(root, 'main/bound-together/index.html'), 'utf8');
assert.ok(boundTogether.includes('<title>11:11 · Some Things Are Worth Waiting For</title>'));
assert.ok(boundTogether.includes('noindex,nofollow,noarchive'));
assert.ok(boundTogether.includes('no-referrer'));
assert.ok(!boundTogether.includes('content="undefined"'));
const BOUND_SPOILER_RE = /Bound Together by Faith|Matthew 19:26|Philippians 4:13|bracelet/i;
assert.ok(!BOUND_SPOILER_RE.test(boundTogether), 'Stage One metadata must not leak reveal details');
const boundTogetherThumb = await readFile(resolve(root, 'main/menu/img/bound-together.svg'), 'utf8');
assert.ok(!BOUND_SPOILER_RE.test(boundTogetherThumb), 'Stage One thumbnail must not leak reveal details');
const littleThings = await readFile(resolve(root, 'main/little-things/index.html'), 'utf8');
assert.ok(littleThings.includes('<title>11:11 PM · THE LITTLE THINGS I KEEP</title>'));
assert.ok(littleThings.includes('noindex,nofollow,noarchive'));
assert.ok(littleThings.includes('no-referrer'));
assert.ok(!littleThings.includes('content="undefined"'));
const newYear2027 = await readFile(resolve(root, 'main/new-year-2027/index.html'), 'utf8');
assert.ok(newYear2027.includes('<title>My Last 11:11, My First 12:00 — From 2026 to 2027, With You.</title>'));
assert.ok(newYear2027.includes('noindex,nofollow,noarchive'));
assert.ok(newYear2027.includes('no-referrer'));
assert.ok(!newYear2027.includes('content="undefined"'));
const ourLittleHome = await readFile(resolve(root, 'main/our-little-home/index.html'), 'utf8');
assert.ok(ourLittleHome.includes('<title>A Little Home for Us</title>'));
assert.ok(ourLittleHome.includes('noindex,nofollow,noarchive'));
assert.ok(ourLittleHome.includes('no-referrer'));
assert.ok(!ourLittleHome.includes('content="undefined"'));
const fourth = await readFile(resolve(root, 'main/four-months/index.html'), 'utf8');
assert.ok(fourth.includes('<title>12:12 AM · FOUR MONTHS, A THOUSAND LITTLE THINGS</title>'));
assert.ok(fourth.includes('APAT NA BUWAN. MGA MUNTING ALAALA.'));
assert.ok(fourth.includes('noindex,nofollow,noarchive'));
assert.ok(!fourth.includes('content="undefined"'));
const avocadoria = await readFile(resolve(root, 'main/avocadoria/index.html'), 'utf8');
assert.ok(avocadoria.includes('content="ISANG LATA, APAT NA SURPRISE DELIVERY'), 'Avocadoria link preview description is missing');
assert.ok(!avocadoria.includes('content="undefined"'), 'Avocadoria link preview must not contain undefined metadata');
const tickets = await readFile(resolve(root, 'main/tickets/index.html'), 'utf8');
assert.ok(tickets.includes('<title>11:11 PM · TWO TICKETS, ONE LOVE STORY</title>'), 'The TICKETS invitation is missing');
const tabi = await readFile(resolve(root, 'main/tabi/index.html'), 'utf8');
assert.ok(tabi.includes('<title>1:11 · TABI MUNA TAYO — PARA SA CHICAAA KO</title>'), 'The TABI invitation is missing');
const aircon = await readFile(resolve(root, 'main/aircon/index.html'), 'utf8');
assert.ok(aircon.includes('<title>AIRCON · TAYO MUNA</title>'), 'The AIRCON invitation is missing from the Firebase build');
const mainSite = config.hosting.find(site => site.site === 'chica-keicodes-dev');
assert.ok(mainSite.redirects?.some(r => r.source.startsWith('/333') && r.destination === '/aircon'), '/333 must redirect to /aircon');
await assert.rejects(access(resolve(root, 'main/333/index.html')), 'The old /333 page must not be published beside /aircon');
const matamis = await readFile(resolve(root, 'main/matamis/index.html'), 'utf8');
assert.ok(matamis.includes('<title>10:10 · MATAMIS</title>'), 'The MATAMIS invitation is missing from the Firebase build');
const hiling = await readFile(resolve(root, 'main/hiling/index.html'), 'utf8');
assert.ok(hiling.includes('<title>11:11 · HILING — SA LAHAT NG HILING, IKAW.</title>'), 'The HILING invitation must survive consolidation');
const biyahe = await readFile(resolve(root, 'main/biyahe/index.html'), 'utf8');
const kwintas = await readFile(resolve(root, 'main/kwintas/index.html'), 'utf8');
assert.ok(kwintas.includes('<title>11:11 · ANG KWINTAS NATIN — PARA SA CHICAAAA KO</title>'), 'The KWINTAS invitation is missing');
assert.ok(biyahe.includes('<title>11:11 PM · BIYAHE NATIN — PARA SA ASAWAAAA KO</title>'), 'The 11:11 BIYAHE invitation is missing');
for (const source of manifest.sources) await access(resolve(root, source.name, source.mount, 'index.html'));
assert.equal(config.hosting.length, 6);
for (const site of config.hosting) {
  assert.ok(site.public.startsWith('.firebase-hosting/'));
  for (const rewrite of site.rewrites) if (rewrite.function) assert.equal(rewrite.function.region, 'asia-southeast1');
}
for (const source of manifest.sources.filter(item => item.kind === 'song')) {
  const html = await readFile(resolve(root, source.name, source.mount, 'index.html'), 'utf8');
  assert.ok(!html.includes('.vercel.app'), 'A recording still depends on Vercel');
  const main = await readFile(resolve(root, 'main', source.mainMount || source.mount, 'index.html'), 'utf8');
  assert.ok(!main.includes('.vercel.app'), 'A main-site recording still depends on Vercel');
  const mediaPath = `/${source.mainMount || source.mount}/media/para-sa-chica.mp4`;
  assert.ok(main.includes(mediaUrl(mediaPath)), 'The recording must load its verified Storage video');
  assert.ok(html.includes(mediaUrl(mediaPath)), 'The compatibility recording must load its verified Storage video');
}
let count = 0;
let total = 0;
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else {
      assert.ok(!/^chat(?: \(\d+\))?\.txt$/i.test(entry.name), 'Raw chat export was included');
      assert.ok(!entry.name.startsWith('.env'), 'Environment file was included');
      const relPath = relative(root, path).replaceAll('\\', '/');
      if (relPath.startsWith('main/') && /\.(?:html|js|mjs|css|json|svg)$/i.test(entry.name)) {
        const text = await readFile(path, 'utf8');
        assert.ok(
          !FORBIDDEN_RE.test(text),
          `Spoiler leak detected in public build file: ${relPath}`,
        );
      }
      const generatedScenery = ['main/scenes/biyahe-ride-realistic.png', 'main/scenes/biyahe-stop-realistic.png'].includes(relPath) || /^main\/scenes\/(?:sa-wakas|may-ilaw|dito-lang-ako|doomsday)-[a-z0-9-]+\.jpg$/.test(relPath) || /^main\/scenes\/ukay-ukay-[a-z0-9-]+\.webp$/.test(relPath) || /^main\/scenes\/doomsday-clock\/[a-z0-9-]+\.webp$/.test(relPath) || /^main\/scenes\/bound-together\/[a-z0-9-]+\.webp$/.test(relPath) || /^main\/scenes\/little-things\/[a-z0-9-]+\.webp$/.test(relPath) || /^main\/scenes\/our-little-home\/[a-z0-9-]+\.(?:webp|jpg)$/.test(relPath);
      assert.ok(generatedScenery || !/\.(?:jpe?g|png|webp|gif|avif|heic|mp4|mov|webm|mp3|m4a|ogg|wav)$/i.test(entry.name), 'Personal media must be external to Hosting: '+relPath);
      const info = await stat(path);
      if (generatedScenery) assert.ok(info.size < 3 * 1024**2, 'Generated scenery exceeds 3 MB');
      assert.ok(info.size < 2 * 1024 ** 3, 'Firebase Hosting individual file limit exceeded: ' + relative(root, path));
      count++;
      total += info.size;
    }
  }
}
await walk(root);
assert.ok(Object.keys(catalog.objects).length>1000,'The complete media catalog is missing');
assert.ok(Object.values(catalog.objects).every(o=>o.verified && o.bytes>0 && o.md5),'An unverified cloud object was published');
// Supplied models and generated scenery have individual budgets; preserve the existing limit
// for the rest of the six sites so unrelated bundle growth still fails.
const coupleModel = await stat(resolve(root, 'main/models/chica-y-chico.glb'));
assert.ok(coupleModel.size < 12 * 1024**2, 'The optimized couple model exceeds 12 MB');
const ringModel = await stat(resolve(root, 'main/models/pangako-ring.glb'));
assert.ok(ringModel.size < 10 * 1024**2, 'The optimized ring model exceeds 10 MB');
const scooterModel = await stat(resolve(root, 'main/models/biyahe-scooter.glb'));
const necklaceModel = await stat(resolve(root, 'main/models/kwintas.glb'));
assert.ok(necklaceModel.size < 13 * 1024**2, 'The optimized necklace model exceeds 13 MB');
assert.ok(scooterModel.size < 13 * 1024**2, 'The optimized scooter model exceeds 13 MB');
const avocadoriaModel = await stat(resolve(root, 'main/models/avocadoria.glb'));
assert.ok(avocadoriaModel.size < 11 * 1024**2, 'The optimized avocadoria model exceeds 11 MB');
const capybaraFiles = (await readdir(resolve(root, 'main/assets'))).filter(name => /^sidebyside-capybara-web-.*\.glb$/.test(name));
assert.equal(capybaraFiles.length, 1, 'Exactly one optimized capybara model must be emitted');
const capybaraModel = await stat(resolve(root, 'main/assets', capybaraFiles[0]));
assert.ok(capybaraModel.size < 7 * 1024**2, 'The optimized capybara model exceeds 7 MB');
const rideScenery = await stat(resolve(root, 'main/scenes/biyahe-ride-realistic.png'));
const stopScenery = await stat(resolve(root, 'main/scenes/biyahe-stop-realistic.png'));
const bouquetModel = await stat(resolve(root, 'main/models/gantsilyo.glb'));
assert.ok(bouquetModel.size < 13 * 1024**2, 'The optimized crochet bouquet exceeds 13 MB');
let tahananModelBytes = 0;
for (const name of ['capybara', 'flowers', 'avocadoria']) {
  const model = await stat(resolve(root, `main/models/tahanan/${name}.glb`));
  assert.ok(model.size < 2 * 1024**2, `Tahanan ${name} exceeds 2 MB`);
  tahananModelBytes += model.size;
}
let plakaModelBytes = 0;
for (const name of ['turntable', 'vinyl']) {
  const model = await stat(resolve(root, `main/models/plaka/${name}.glb`));
  assert.ok(model.size < 3 * 1024**2, `Plaka ${name} exceeds 3 MB`);
  plakaModelBytes += model.size;
}
assert.ok(plakaModelBytes < 4 * 1024**2, 'The two plaka models exceed 4 MB combined');
let mayIlawSceneryBytes = 0;
for (const name of ['arrival', 'doorway', 'kitchen', 'terrace', 'warm-light']) {
  const img = await stat(resolve(root, `main/scenes/may-ilaw-${name}.jpg`));
  assert.ok(img.size < 2 * 1024**2, `May Ilaw ${name} scenery exceeds 2 MB`);
  mayIlawSceneryBytes += img.size;
}
let ditoLangAkoSceneryBytes = 0;
for (const name of ['door', 'room', 'window']) {
  const img = await stat(resolve(root, `main/scenes/dito-lang-ako-${name}.jpg`));
  assert.ok(img.size < 2 * 1024**2, `Dito Lang Ako ${name} scenery exceeds 2 MB`);
  ditoLangAkoSceneryBytes += img.size;
}
let doomsdaySceneryBytes = 0;
for (const name of ['official-poster', 'backdrop', 'marquee']) {
  const img = await stat(resolve(root, `main/scenes/doomsday-${name}.jpg`));
  assert.ok(img.size < 2 * 1024**2, `Doomsday ${name} scenery exceeds 2 MB`);
  doomsdaySceneryBytes += img.size;
}
let ukayUkaySceneryBytes = 0;
for (const asset of ukayUkayAssets) {
  const img = await stat(resolve(root, 'main', asset));
  assert.ok(img.size < 1024**2, `Ukay-ukay asset ${asset} exceeds 1 MB`);
  ukayUkaySceneryBytes += img.size;
}
let doomsdayClockSceneryBytes = 0;
for (const asset of doomsdayClockAssets) {
  const img = await stat(resolve(root, 'main', asset));
  assert.ok(img.size < 1024**2, `Doomsday Clock asset ${asset} exceeds 1 MB`);
  doomsdayClockSceneryBytes += img.size;
}
const manilaRoads = await stat(resolve(root, 'main/scenes/doomsday-clock/manila-roads.json'));
assert.ok(manilaRoads.size < 512 * 1024, 'Regional map geometry exceeds 512 KB');
doomsdayClockSceneryBytes += manilaRoads.size;
let boundTogetherAssetsBytes = 0;
for (const asset of boundTogetherAssets) {
  const img = await stat(resolve(root, 'main', asset));
  assert.ok(img.size < 1024**2, `Bound Together asset ${asset} exceeds 1 MB`);
  boundTogetherAssetsBytes += img.size;
}
for (const modelName of ['matthew-19-26.glb', 'philippians-4-13.glb']) {
  const model = await stat(resolve(root, 'main/models', modelName));
  assert.ok(model.size < 5 * 1024**2, `Bracelet model ${modelName} exceeds 5 MB`);
  boundTogetherAssetsBytes += model.size;
}
let littleThingsAssetsBytes = 0;
for (const asset of littleThingsAssets) {
  const img = await stat(resolve(root, 'main', asset));
  assert.ok(img.size < 1024**2, `Little Things asset ${asset} exceeds 1 MB`);
  littleThingsAssetsBytes += img.size;
}
let ourLittleHomeAssetsBytes = 0;
for (const asset of ourLittleHomeAssets) {
  const img = await stat(resolve(root, 'main', asset));
  assert.ok(img.size < 512 * 1024, `Our Little Home asset ${asset} exceeds 512 KB`);
  ourLittleHomeAssetsBytes += img.size;
}
const remainderBytes = total - ourLittleHomeAssetsBytes - littleThingsAssetsBytes - boundTogetherAssetsBytes - doomsdayClockSceneryBytes - ukayUkaySceneryBytes - doomsdaySceneryBytes - ditoLangAkoSceneryBytes - mayIlawSceneryBytes - plakaModelBytes - tahananModelBytes - coupleModel.size - ringModel.size - scooterModel.size - necklaceModel.size - avocadoriaModel.size - capybaraModel.size - bouquetModel.size - rideScenery.size - stopScenery.size;
assert.ok(remainderBytes < 26 * 1024**2, `The six hosting bundles excluding the supplied models and generated scenery unexpectedly exceed 26 MB (got ${(remainderBytes / 1024**2).toFixed(2)} MB)`);
console.log(`Verified six sites, API routing, recordings, albums, and shared messages (${count} files, ${Math.round(total / 1024 ** 2)} MB).`);
