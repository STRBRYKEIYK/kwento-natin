import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { mediaUrl } from '../functions/src/shared/media.js';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const invitations = [
  {
    path: 'our-little-home',
    title: 'A Little Home for Us',
    description: 'A little dream, one ordinary day at a time.',
    image: 'https://chica.keicodes.dev/scenes/our-little-home/hero-og.jpg',
  },
  {
    path: 'new-year-2027',
    title: 'My Last 11:11, My First 12:00 — From 2026 to 2027, With You.',
    description: 'From our last 11:11 of 2026 to our first 12:00 of 2027 — ten chapters of memories, love letters, midnight countdown, and prayer for CHICAAAA.',
    image: 'https://chica.keicodes.dev/menu/img/new-year-2027.svg',
  },
  {
    path: 'little-things',
    title: '11:11 PM · THE LITTLE THINGS I KEEP',
    description: 'A Little Piece of You, Wherever I Go. Some moments are small enough to fit in a pocket, yet precious enough to keep in my heart.',
    image: 'https://chica.keicodes.dev/menu/img/little-things.svg',
  },
  {
    path: 'bound-together',
    title: '11:11 · Some Things Are Worth Waiting For',
    description: 'Some things are worth waiting for. A quiet little surprise waiting for 11:11 PM PHT.',
    image: 'https://chica.keicodes.dev/menu/img/bound-together.svg',
  },
  {
    path: 'doomsday-secret',
    title: '11:11 PM · The Doomsday Secret',
    description: 'Two surprises. One secret waiting. Unlocks December 23, 2026 at 2:00 PM PHT.',
    image: 'https://chica.keicodes.dev/menu/img/doomsday-secret.svg',
  },
  {
    path: 'doomsday-clock',
    title: '11:11 PM · The Doomsday Clock',
    description: 'Two people. One destination. Isang munting 11:11 keepsake para sa ating dalawa.',
    image: 'https://chica.keicodes.dev/menu/img/doomsday-clock.svg',
  },
  {
    path: 'ukay-ukay',
    title: 'Ang Ukay-Ukay ni Chico • 11:11',
    description: 'Isang munting 11:11 fitting-room date para sa ating dalawa.',
    image: 'https://chica.keicodes.dev/menu/img/ukay-ukay.svg',
  },
  {
    path: 'naka-reserve-sayo',
    title: "Naka-Reserve Sa'yo.",
    description: 'Hindi lang sa sinehan. Isang munting cinematic love letter.',
    image: 'https://chica.keicodes.dev/menu/img/naka-reserve-sayo.svg',
  },
  {
    path: 'maling-caption',
    title: '11:11 PM · MALING CAPTION, TAMANG TAO',
    description: 'MAY MALI POOO SA MGA PICTURE KANINA, ASAWAAAA. PAKITULUNGAN NGA PO YUNG CHICOOO MO. HSHSHSHHSSH!',
    image: 'https://chica.keicodes.dev/menu/img/maling-caption.svg',
  },
  {
    path: 'pahinga-muna',
    title: 'Pahinga Muna',
    description: 'Isang munting pahinga para sa’yo.',
    image: 'https://chica.keicodes.dev/menu/img/pahinga-muna.svg',
  },
  {
    path: 'doomsday-date',
    title: '12:12 PM · AVENGERS: DOOMSDAY — MOVIE DATE NATIN',
    description: 'MOVIE DATE INVITATION PARA KAY CHICAAAA. PILIIN ANG SM CINEMA BRANCH, PETSA, ORAS, AT MAGKATABING UPUAN NATIN PARA SA AVENGERS: DOOMSDAY. 12:12 PM SPECIAL · DECEMBER 17, 2026.',
    image: 'https://chica.keicodes.dev/menu/img/doomsday-date.svg',
  },
  {
    path: 'dito-lang-ako',
    title: '11:11 PM · DITO LANG AKO — MAY LUGAR KA PALAGI SA TABI KO',
    description: 'ISANG TAHIMIK NA ROOM NA PWEDE MONG BALIKAN KAHIT KAILAN. LABING-ISANG SULAT, PANALANGIN, YAKAP, AT ANG PANGAKO NG CHICOOO MO. 11:11 PM SPECIAL · DECEMBER 16, 2026.',
    image: 'https://chica.keicodes.dev/menu/img/dito-lang-ako.svg',
  },
  {
    path: 'musubi',
    title: '11:11 PM · MUSUBI — I MISS YOUUU BIBI!!!',
    description: 'FROM YOUR HANDS, TO MINE, TO OUR FUTURE KITCHEN. MADE BY CHICO. TAUGHT BY CHICA. MADE WITH LOVE. 11:11 PM SPECIAL · DECEMBER 15, 2026.',
    image: 'https://chica.keicodes.dev/menu/img/musubi.svg',
  },
  {
    path: 'care-package',
    title: '11:11 PM · ALAGANG CHICOOO — LITTLE PACKAGES, ENDLESS LOVE',
    description: 'BAWAT PADALA, MAY KWENTO. ISANG MUNTING TAHANAN NG MGA CARE PACKAGES AT ALAALA NINA CHICO AT CHICA — AT ISANG SURPRISE NA SABAY NATING BUBUKSAN.',
    image: 'https://chica.keicodes.dev/menu/img/care-package.svg',
  },
  {
    path: 'may-ilaw',
    title: "11:11 PM · MAY ILAW NA NAGHIHINTAY SA'YO — CHICO & CHICA",
    description: "HALIKA POOOO, ASAWAAAA KOOOO. MAY PINTO AKONG GUSTONG BUKSAN NATING DALAWAAAA. SPECIAL 11:11 PM · DECEMBER 13, 2026.",
    image: 'https://chica.keicodes.dev/scenes/may-ilaw-arrival.jpg',
  },
  {
    path: 'kabisado',
    title: '11:11 PM · KABISADO — SA BAWAT DETALYE MO',
    description: 'SA MARAMING DETALYE NG BUHAY KO, MAY BAHAGI MO. A SPECIAL 11:11 PM REGALO BY CHICO · DECEMBER 12, 2026.',
    image: 'https://chica.keicodes.dev/menu/img/kabisado.svg',
  },
  {
    path: 'lutong-pagmamahal',
    title: '11:11 PM · LUTONG MAY PAGMAMAHAL — CHICO & CHICA',
    description: 'THE FELIPE FAMILY RECIPE BOOK. MGA PAGKAING MAY KASAMANG KWENTO, ALAALA AT PAGMAMAHAL. FIRST EDITION · DECEMBER 11, 2026.',
    image: 'https://chica.keicodes.dev/menu/img/lutong-pagmamahal.svg',
  },
  {
    path: 'sa-wakas',
    title: '11:11 PM · SA WAKAS — PARA SA AKING CHICAAAA',
    description: 'MGA LIHAM MULA SA MGA ARAW NA IPINAPANALANGIN NATIN. SPECIAL 11:11 · DECEMBER 10, 2026.',
    image: 'https://chica.keicodes.dev/menu/img/sa-wakas.svg',
  },
  {
    path: 'unfinished-list',
    title: '11:11 PM · THE UNFINISHED LIST — CHICO & CHICA',
    description: 'MGA BAGAY NA GUSTO PA NATING MARANASAN NANG MAGKASAMA. ISANG LIVING NOTEBOOK NA PAREHO NATING PWEDENG SULATAN, DAGDAGAN, AT BALIKAN. SPECIAL 11:11 · DECEMBER 9, 2026.',
    image: 'https://chica.keicodes.dev/menu/img/unfinished-list.svg',
  },
  {
    path: 'family-bible',
    title: '11:11 PM · ANG UNANG PAHINA NG ATING TAHANAN',
    description: 'ISANG INTERACTIVE FAMILY BIBLE PARA SA TAHANANG IPINAPANALANGIN NATING BUUIN. CHICO & CHICA · DECEMBER 8, 2026 · 11:11 PM.',
    image: 'https://chica.keicodes.dev/menu/img/family-bible.svg',
  },
  {
    path: 'plaka',
    title: '11:11 PM · CHICO RECORDS — SA LAHAT NG BUKAS, IKAW',
    desc: 'ISANG AWIT. ISANG PANGARAP. PARA SA’YO. CHICO RECORDS · ACOUSTIC SESSIONS VOL. 01 · PARA KAY CHICA.',
    image: 'https://chica.keicodes.dev/menu/img/plaka.svg',
  },
  {
    path: 'tahanan',
    title: '11:11 PM · TAHANAN — PARA SA AKING CHICAAAA',
    description: 'PUMASOK SA TAHANANG PINAPANGARAP NATIN. MGA ALAALA, MGA KANTA, AT ISANG MUNTING PAGLAKAD SA BUKAS NATIN. HAPPY FOURTH MONTHSARY, CHICAAAA KO.',
    image: 'https://chica.keicodes.dev/menu/img/tahanan.svg',
  },
  {
    path: 'four-months',
    title: '12:12 AM · FOUR MONTHS, A THOUSAND LITTLE THINGS',
    description: 'APAT NA BUWAN. MGA MUNTING ALAALA. ISANG KWENTO NATIN. PARA SA AKING CHICAAAA — DECEMBER 6, 2026.',
    image: 'https://chica.keicodes.dev/menu/img/fourth-monthsary.svg',
  },
  {
    path: 'gantsilyo',
    title: '11:11 PM · THE FLOWERS THAT NEVER WILT',
    description: 'YUNG CROCHET FLOWERS NA GALING SA’YO. LIMANG MUNTING PASASALAMAT AT ISANG LIHAM PARA SA CHICAAAA KO.',
    image: 'https://chica.keicodes.dev/assets/gantsilyo/bouquet-today.jpg',
  },
  {
    path: 'sidebyside',
    title: '11:11 PM · SOMEDAY, SIDE BY SIDE',
    description: 'ANG KWENTO NI CHICOBARA AT CHICABARA. DALAWANG MUNTING KASAMA, ISANG PANGARAP NA MAGKATABI. PARA SA CHICAAAA KO.',
    image: 'https://chica.keicodes.dev/assets/sidebyside/chicobara-tulips.jpg',
  },
  {
    path: 'angkutob',
    title: '11:11 · PARA SA ATIN',
    description: 'ISANG MUNTING KWENTO NA PARA SA ATING DALAWA LANG.',
    image: 'https://chica.keicodes.dev/menu/img/angkutob.svg',
  },
  {
    path: 'avocadoria',
    title: '11:11 · AVOCADORIA — ANG LASA NG PAG-ALALA',
    description: 'ISANG LATA, APAT NA SURPRISE DELIVERY, AT TATLONG BUWAN NG MATATAMIS NA ALAALA. BUKSAN ANG SULAT NG CHICOOO MO.',
    image: 'https://chica.keicodes.dev/assets/avocadoria/third-delivery-tin.jpg',
  },
  {
    path: 'photobooth',
    title: '11:11 PM · OUR LOVE BEYOND THE FRAMES',
    desc: 'FOUR FRAMES, A LIFETIME BEYOND THEM. ANG PHOTOBOOTH NATIN NOONG OCTOBER 29, MGA LITRATO, VIDEO, AT ISANG LIHAM PARA SA CHICAAAA KO.',
    image: 'https://chica.keicodes.dev/assets/photobooth/after-strip.jpg',
  },
  {
    path: 'tickets',
    title: '11:11 PM · TWO TICKETS, ONE LOVE STORY',
    desc: 'DALAWANG TICKET, MAGKATABING UPUAN, AT ISANG PUSONG PINAGHANDAAN KANG MAKASAMA. PARA SA CHICAAAA KO.',
    image: 'https://chica.keicodes.dev/menu/img/tickets.svg',
  },
  {
    path: 'letters',
    title: '11:11 PM · THE LETTERS I NEVER PUT AWAY',
    description: 'MGA SULAT MO, MUNTING PAALALA NG PAGMAMAHAL. BUKSAN ANG MGA LIHAM AT ITABI SA ATING CORKBOARD, ASAWAAAA KO.',
    image: 'https://chica.keicodes.dev/assets/letters/letters_pinned.jpg',
  },
  {
    path: 'kwintas',
    title: '11:11 · ANG KWINTAS NATIN — PARA SA CHICAAAA KO',
    description: 'PANGALAN KO, MALAPIT SA PUSO MO. PANGALAN MO, MALAPIT SA AKIN. ANG KWENTO NG DALAWANG MONOGRAM AT ISANG LIHAM MULA SA CHICOOO MO.',
    image: 'https://chica.keicodes.dev/assets/kwintas/necklace-portrait.jpg',
  },
  {
    path: 'biyahe',
    title: '11:11 PM · BIYAHE NATIN — PARA SA ASAWAAAA KO',
    description: 'TWO HELMETS, ONE ADV 160 RS, COUNTLESS ROADS TO EXPLORE. BAWAT KILOMETRO, MAGKASAMA. ISANG BIYAHENG PINAPANGARAP NINA CHICO AT CHICA.',
    image: 'https://chica.keicodes.dev/menu/img/biyahe.svg',
  },
  {
    path: 'lego-house',
    title: '3:33 · A LEGO HOUSE — PARA SA CHICAAAA KO',
    description: 'ONE LITTLE PIECE AT A TIME. MAY TAHANAN TAYONG BINUBUO, MAY MGA PANGARAP TAYONG TUTUPARIN, AT MAY PAGMAMAHAL TAYONG PATULOY NA AALAGAAN.',
    image: 'https://chica.keicodes.dev/menu/img/lego-house.svg',
  },
  {
    path: 'pangako',
    title: '2:22 · PANGAKO — PARA SA CHICAAA KO',
    description: 'MGA PANGAKO NATIN. BALANSE, PAGKAKAISA, TIYAGA, AT TIWALA SA TAMANG PANAHON NI LORD. IKAW AT AKO, MAGKASAMA.',
    image: 'https://chica.keicodes.dev/menu/img/pangako.svg',
  },
  {
    path: 'tabi',
    title: '1:11 · TABI MUNA TAYO — PARA SA CHICAAA KO',
    description: 'ISANG TAHIMIK NA SANDALI AT ISANG MALUMANAY NA LIHAM MULA SA CHICOOO MO. PARA SA CHICAAA KO.',
    image: 'https://chica.keicodes.dev/menu/img/tabi.svg',
  },
  {
    path: 'hapon',
    title: '12:12 · HAPON NATIN — PARA SA CHICAAA KO',
    description: 'ISANG PICNIC PARA SA DALAWA, ISANG BULAKLAK, AT LIHAM NI CHICO SA GITNA NG ARAW. TABI MUNA TAYO, ASAWA KO.',
    image: 'https://chica.keicodes.dev/menu/img/hapon.svg',
  },
  {
    path: 'one-minute-eleven-memories',
    title: '1:11 · ANG PABORITO KONG BALIKAN, IKAW',
    description: 'LABING-ISANG PAGKIKITA. MULA AGOSTO 6 HANGGANG NOBYEMBRE 17. PARA SA CHICAAA KO.',
    image: 'https://chica.keicodes.dev/assets/photos/photo_3@08-08-2026_14-13-20.jpg',
  },
  {
    path: 'aircon',
    title: 'AIRCON · TAYO MUNA',
    description: 'ISANG MUNTING SECRET NATIN. PARA SA CHICAAA KO, WITH LOVE, YOUR CHICOOO.',
    image: 'https://chica.keicodes.dev/menu/img/aircon.jpg',
  },
  {
    path: 'matamis',
    title: '10:10 · MATAMIS',
    description: 'ISANG RESIPI PARA SA PINAKAMATAMIS NA 10:10. PARA SA CHICAAA KO, WITH LOVE, YOUR CHICOOO.',
    image: 'https://chica.keicodes.dev/menu/img/matamis.jpg',
  },
  {
    path: 'hiling',
    title: '11:11 · HILING — SA LAHAT NG HILING, IKAW.',
    description: 'BUKSAN ANG BINTANA. ITUPI ANG ISANG HILING AT PALIPARIN SA GABI. PARA SA MGA BUKAS NINA CHICO AT CHICA.',
    image: 'https://chica.keicodes.dev/menu/img/hiling.png',
  },
  {
    path: 'yakap',
    title: '12:12 · YAKAP — PARA SA CHICAAA KO',
    description: 'ISANG CAPYBARA, ISANG PUSO, MGA TULIPS, AT YAKAP NG CHICO MO. MAY SULAT NA PARA SA’YO LANG.',
    image: 'https://chica.keicodes.dev/menu/img/yakap.png',
  },
];

for (const { path, title, description, image } of invitations) {
  let page = html
  .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, `$1${description}`)
  .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title}`)
  .replace(/(<meta property="og:description" content=")[^"]*/, `$1${description}`)
  .replace(/(<meta property="og:image" content=")[^"]*/, `$1${mediaUrl(image).replaceAll('&','&amp;')}`);
  if (['angkutob', 'four-months', 'tahanan', 'plaka', 'family-bible', 'unfinished-list', 'sa-wakas', 'lutong-pagmamahal', 'kabisado', 'may-ilaw', 'care-package', 'musubi', 'dito-lang-ako', 'doomsday-date', 'pahinga-muna', 'maling-caption', 'naka-reserve-sayo', 'ukay-ukay', 'doomsday-clock', 'doomsday-secret', 'bound-together', 'little-things', 'new-year-2027', 'our-little-home'].includes(path)) page = page.replace('</head>', '    <meta name="robots" content="noindex,nofollow,noarchive" />\n    <meta name="referrer" content="no-referrer" />\n  </head>');
  const directory = new URL(`../dist/${path}/`, import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), page);
  console.log(`Built ${path} invitation with its own WhatsApp link preview.`);
}
