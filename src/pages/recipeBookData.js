import { mediaUrl } from '../media.js';

export const BOOK_META = {
  title: 'The Felipe Family Recipe Book',
  subtitle: 'Mga pagkaing may kasamang kwento, alaala at pagmamahal.',
  edition: 'FIRST EDITION · DECEMBER 11, 2026',
  dateStamp: 'DECEMBER 11, 2026 · 11:11 PM',
  documentTitle: '11:11 PM · LUTONG MAY PAGMAMAHAL — CHICO & CHICA',
  musicUrl: mediaUrl('/assets/sa-wakas/bawat-daan.mp3'),
};

export const FINAL_DEDICATION = [
  'ASAWA KO,',
  'BALANG ARAW, SANA MAPUNO NATIN ANG LIBRONG ITO NG MGA RECIPE NA MAGKASAMA NATING NATUTUNAN, NILUTO, AT PINAGSALUHAN.',
  'MGA PAGKAING MAY KANYA-KANYANG KWENTO. MGA LASANG MAGPAPAALALA SA ATIN NG ATING MGA UNANG TAON NA MAGKASAMA.',
  'AT KAPAG MATANDA NA TAYO, SANA MABALIKAN NATIN ANG UNANG PAHINANG ITO — YUNG ARAW NA MAY INUWI AKONG MUSUBI NA GAWA MO, BAKED SUSHI AT MAJA BLANCA MULA KAY TITA BETH.',
  'THANK YOU FOR TODAY, ASAWA KO.',
  'MARAMI PA TAYONG PAGKAING PAGSASALUHAN AT MGA ALAALANG PAGLULUTUAN.',
  'WITH LOVE,',
  'YOUR CHICO',
  'DECEMBER 11, 2026 · 11:11 PM',
];

const photo = (file, caption) => ({ url: mediaUrl(`/assets/lutong-pagmamahal/${file}.jpg`), caption });
const blank = { ingredients: '', instructions: '', dedication: '', firstPrepared: '', photos: [], videoUrl: '', updatedAt: 0 };
export const SEED_RECIPES = [
  { id: 'musubi', videoUrl: mediaUrl('/assets/lutong-pagmamahal/chico-message.mp4'), title: 'Musubi ni Chica', byline: 'Mula sa mga kamay ni Chica', firstPrepared: '2026-12-11', memory: 'Ngayong araw, personal kang naghanda ng musubi para sa akin. Asawa ko, salamat sa oras at pag-aalaga mo. Ito ang unang pahina ng mga pagkaing pagsasaluhan natin.', photos: [photo('our-table', 'Musubi ni Chica, baked sushi at maja blanca ni Tita Beth · December 11, 2026'), photo('sharing-musubi', 'Magkasamang tumitikim, magkasamang gumagawa ng alaala.'), photo('our-first-bites', 'Mga unang subo natin ngayong araw.')] },
  { id: 'baked-sushi', title: 'Baked Sushi ni Tita Beth', byline: 'Lutong may pagmamahal ni Tita Beth', firstPrepared: '2026-12-11', memory: 'Paborito kong baked sushi, at isa sa mga biyayang naiuwi ko ngayong araw. Salamat, Tita Beth, sa pagkaing may kasamang pag-aalaga.', photos: [photo('baked-sushi', 'Baked sushi ni Tita Beth, sa gintong lalagyan.'), photo('one-more-bite', 'Isa pang subo ng paborito kong baked sushi.')], videoUrl: mediaUrl('/assets/lutong-pagmamahal/appreciation.mp4') },
  { id: 'maja-blanca', title: 'Maja Blanca ni Tita Beth', byline: 'Isa pang munting biyaya mula kay Tita Beth', firstPrepared: '2026-12-11', memory: 'Kasama ng musubi at baked sushi, may maja blanca rin mula kay Tita Beth. Isa pang matamis na alaala na maiingatan sa librong ito.', photos: [photo('tita-beth-tins', 'Baked sushi at maja blanca mula kay Tita Beth.')] },
  { id: 'banana-latte', title: 'Spiced Banana Latte Tres Leches ni Chico', byline: 'Isang original creation ni Chico', memory: 'Isang original creation ko na excited kong ibinahagi sa iyo, asawa ko. Dito natin itatabi ang totoong recipe kapag naisulat na natin.' },
  { id: 'oatmeal', title: 'Oatmeal ni Chica', byline: 'Maraming powdered milk, gaya ng paghahanda mo', memory: 'Oatmeal na inihanda mo, na may maraming powdered milk. Minsan, nasa mga simpleng pagkain ang pinakamalambing na pag-aalaga.' },
  { id: 'mahi-mahi', title: 'Grilled Mahi-Mahi ni Chico', byline: 'Isang pagkaing gusto kong ihanda para sa iyo', memory: 'Ito ang gusto kong personal na ihanda para sa iyo. May pahina na rito para sa araw na maluto at mapagsaluhan natin.', future: true },
  ...[
    ['carbonara', 'Carbonara ni Chica', 'Chica'],
    ['garlic-shrimp', 'Buttered Garlic Shrimp ni Chica', 'Chica'],
    ['buko-pandan', 'Buko Pandan ni Chica', 'Chica'],
    ['mango-tapioca', 'Mango Tapioca ni Chica', 'Chica'],
    ['coffee-jelly', 'Coffee Jelly ni Chica', 'Chica'],
    ['original-chico', 'Original recipes ni Chico', 'Chico'],
    ['sabay-tayo', 'Mga pagkaing sabay nating matututunang lutuin', 'Chico & Chica'],
  ].map(([id, title, byline]) => ({ id, title, byline, memory: '', future: true })),
].map((recipe, index) => ({ ...blank, future: false, ...recipe, num: String(index + 1).padStart(2, '0'), order: index }));

export function mergeRecipes(overrides = []) {
  const byId = new Map(SEED_RECIPES.map(r => [r.id, { ...r }]));
  for (const item of overrides) {
    if (!item || typeof item.id !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(item.id)) continue;
    const base = byId.get(item.id) || { ...blank, id: item.id, title: '', byline: '', memory: '', future: true, order: 1000 };
    const clean = { ...base };
    for (const key of ['title', 'byline', 'memory', 'firstPrepared', 'ingredients', 'instructions', 'dedication']) {
      if (typeof item[key] === 'string') clean[key] = item[key];
    }
    if (!clean.title.trim()) continue;
    if (Array.isArray(item.photos)) clean.photos = item.photos.filter(p => p && /^https:\/\//.test(p.url)).map(p => ({url: p.url, caption: String(p.caption || '')}));
    if (Number.isFinite(item.order)) clean.order = item.order;
    if (Number.isFinite(item.updatedAt)) clean.updatedAt = item.updatedAt;
    byId.set(item.id, clean);
  }
  return [...byId.values()].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id)).map((r, i) => ({ ...r, num: String(i + 1).padStart(2, '0') }));
}
