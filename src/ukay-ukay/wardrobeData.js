export const WARDROBE_STORAGE_KEY = 'kwento:ukay-ukay:v1';

export const HERO_IMAGE = {
  src: '/scenes/ukay-ukay-wardrobe.webp',
  width: 1536,
  height: 1024,
  alt: 'Tatlong vintage tops na nakasabit sa kahoy na hanger sa golden-hour terracotta wall: navy quarter zip, oatmeal knit, at mocha corduroy jacket.',
};

export const POCKET_IMAGE = {
  src: '/scenes/ukay-ukay-pocket-letter.webp',
  width: 1200,
  height: 900,
  alt: 'Close-up ng mocha corduroy jacket pocket na may nakasilip na nakatuping ivory note sa mainit na ilaw.',
};

export const CATEGORIES = [
  { id: 'top', label: 'Top', hint: 'Pili ka ng gusto mong top para kay Chico' },
  { id: 'bottom', label: 'Bottom', hint: 'Paresan natin ng komportableng pants' },
  { id: 'finalTouch', label: 'Final touch', hint: 'Sapatos o keep it simple lang po' },
];

export const TOPS = [
  {
    id: 'navy',
    category: 'top',
    name: 'Navy quarter zip',
    shortNote: 'Classic fitting-room look.',
    image: '/scenes/ukay-ukay-top-navy.webp',
    width: 512,
    height: 1024,
    alt: 'Navy blue vintage quarter-zip pullover hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'APPROVED NA POO! Ganito yung look na pwede nating dalhin sa next coffee date natin.',
    letterLine:
      'Navy quarter zip ang pinili mo po! Noted po, stylist CHICAAAA — ikaw na ang mag-aayos ng collar ko sa susunod na magkita tayo.',
    swatches: ['#252936', '#464C5E', '#D5B08B'],
  },
  {
    id: 'cream',
    category: 'top',
    name: 'Oatmeal knit',
    shortNote: 'Warm, cozy casual look.',
    image: '/scenes/ukay-ukay-top-cream.webp',
    width: 512,
    height: 1024,
    alt: 'Oatmeal cream ribbed knit sweater hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'Ang cozy ng pinili mo, ASAWAAAA! Bagay sa lakad na mahaba-haba tapos magka-coffee tayo.',
    letterLine:
      'Cream knit ang pinili mo po! Naiimagine ko yung naka-cozy outfit tayong dalawa, habang nagkakape at nagkukwentuhan.',
    swatches: ['#DEC7A5', '#C2A37E', '#8F7154'],
  },
  {
    id: 'mocha',
    category: 'top',
    name: 'Mocha corduroy',
    shortNote: 'Warm brown earth tones.',
    image: '/scenes/ukay-ukay-top-mocha.webp',
    width: 512,
    height: 1024,
    alt: 'Mocha brown vintage corduroy button jacket hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'BROWN ERA NA POO ANG CHICOOO MOOOO! Pwede tayong mag-match ng earth tones!',
    letterLine:
      'Mocha jacket ang pinili mo po! May pang-match na pala ang CHICOOO MOOOO sa mga earth-tone outfit natin.',
    swatches: ['#6B442A', '#8C5E3C', '#4A2E1C'],
  },
  {
    id: 'olive',
    category: 'top',
    name: 'Muted olive overshirt',
    shortNote: 'Relaxed vintage layer.',
    image: '/scenes/ukay-ukay-top-olive.webp',
    width: 512,
    height: 1024,
    alt: 'Muted olive green vintage cotton overshirt hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'Mukhang ready na po ang CHICOOO mo para sa munting gala nating dalawa!',
    letterLine:
      'Olive overshirt ang pinili mo po! Bagay sa isang munting gala na tayong dalawa lang.',
    swatches: ['#5B634B', '#798064', '#3D4232'],
  },
];

export const BOTTOMS = [
  {
    id: 'taupe',
    category: 'bottom',
    name: 'Relaxed taupe trousers',
    shortNote: 'Soft neutral pair.',
    image: '/scenes/ukay-ukay-bottom-taupe.webp',
    width: 640,
    height: 800,
    alt: 'Relaxed-fit soft taupe pleated chino trousers hanging against a warm terracotta wall.',
    swatches: ['#A89885', '#C7B8A5', '#6E5F4E'],
  },
  {
    id: 'denim',
    category: 'bottom',
    name: 'Straight-cut blue jeans',
    shortNote: 'Easy casual contrast.',
    image: '/scenes/ukay-ukay-bottom-denim.webp',
    width: 640,
    height: 800,
    alt: 'Classic straight-cut medium-washed vintage blue denim jeans hanging against a warm terracotta wall.',
    swatches: ['#4B688A', '#7390AE', '#2E4057'],
  },
  {
    id: 'dark',
    category: 'bottom',
    name: 'Charcoal trousers',
    shortNote: 'Clean, dressier finish.',
    image: '/scenes/ukay-ukay-bottom-dark.webp',
    width: 640,
    height: 800,
    alt: 'Clean relaxed-fit charcoal grey tailored trousers hanging against a warm terracotta wall.',
    swatches: ['#3A3B3E', '#57585C', '#242528'],
  },
];

export const FOOTWEAR = [
  {
    id: 'white-sneakers',
    category: 'finalTouch',
    name: 'Off-white sneakers',
    shortNote: 'Everyday walk-around pair.',
    image: '/scenes/ukay-ukay-shoe-white.webp',
    width: 640,
    height: 640,
    alt: 'Minimalist vintage off-white low-top sneakers placed neatly on a warm terracotta surface.',
    swatches: ['#F3EDE1', '#D9CBB8', '#A69580'],
  },
  {
    id: 'brown-shoes',
    category: 'finalTouch',
    name: 'Warm brown shoes',
    shortNote: 'Slightly dressier touch.',
    image: '/scenes/ukay-ukay-shoe-brown.webp',
    width: 640,
    height: 640,
    alt: 'Classic vintage warm chestnut-brown leather derby shoes placed on a warm terracotta surface.',
    swatches: ['#724328', '#98603C', '#3E2314'],
  },
  {
    id: 'black-sneakers',
    category: 'finalTouch',
    name: 'Dark sneakers',
    shortNote: 'Easy monochrome finish.',
    image: '/scenes/ukay-ukay-shoe-black.webp',
    width: 640,
    height: 640,
    alt: 'Clean dark charcoal suede low-top sneakers placed on a warm terracotta surface.',
    swatches: ['#292729', '#4A4648', '#171516'],
  },
];

export const PALETTES = [
  {
    id: 'coffee-cream',
    name: 'Coffee & Cream',
    colors: [
      { label: 'Cream', hex: '#F3E8D6' },
      { label: 'Mocha', hex: '#8F654A' },
      { label: 'Warm brown', hex: '#4E3326' },
    ],
    note: 'Para sa coffee date nating dalawa, parang ang cozy nitooo!',
  },
  {
    id: 'navy-oatmeal',
    name: 'Navy & Oatmeal',
    colors: [
      { label: 'Deep navy', hex: '#283244' },
      { label: 'Soft beige', hex: '#D8C4AA' },
      { label: 'Off-white', hex: '#F7F1E6' },
    ],
    note: 'Ang linis tignan, ASAWAAAA. Bagay tayong mag-match!',
  },
  {
    id: 'olive-stone',
    name: 'Olive & Stone',
    colors: [
      { label: 'Muted olive', hex: '#5D664D' },
      { label: 'Stone', hex: '#BFB5A5' },
      { label: 'Espresso', hex: '#382B27' },
    ],
    note: 'Ready na po tayo sa isang mahabang lakad habang magkahawak ang kamay.',
  },
];

export const SURPRISE_LOOKS = [
  { top: 'navy', bottom: 'taupe', finalTouch: 'white-sneakers', palette: 'navy-oatmeal' },
  { top: 'mocha', bottom: 'dark', finalTouch: 'brown-shoes', palette: 'coffee-cream' },
  { top: 'olive', bottom: 'denim', finalTouch: 'white-sneakers', palette: 'olive-stone' },
  { top: 'cream', bottom: 'denim', finalTouch: 'black-sneakers', palette: 'coffee-cream' },
];

export const DEFAULT_SELECTION = {
  top: null,
  bottom: 'taupe',
  finalTouch: 'white-sneakers',
  palette: null,
};

export const TOP_BY_ID = Object.fromEntries(TOPS.map(item => [item.id, item]));
export const BOTTOM_BY_ID = Object.fromEntries(BOTTOMS.map(item => [item.id, item]));
export const FOOTWEAR_BY_ID = Object.fromEntries(FOOTWEAR.map(item => [item.id, item]));
export const PALETTE_BY_ID = Object.fromEntries(PALETTES.map(item => [item.id, item]));

export const NEUTRAL_LETTER_LINE =
  'KAHIT ANONG DAMIT PA ANG MAPILI NATIN, EXCITED AKO SA ARAW NA MAGKASAMA NA ULIT TAYO.';

export const LETTER_COPY = {
  title: 'May nakatago pala sa pocket ko, ASAWAAAA.',
  opening: [
    'ASAWAAAA KOOOO!!!',
    'NAALALA MO POO YUNG FITTING SESSION NG CHICOOO MOOOO KANINAAA? YUNG NAPATAWA KITA HABANG NAGSU-SUKAT AKO NG DAMIT AT BIGLA MO AKONG TINAWAG NA CUTE? HSHSHSHHSSH!',
    "ANG SAYA LANG POO NUNG MUNTING SANDALING YUN. SANA SA SUSUNOD, KASAMA NA TALAGA KITANG MAGHANAP NG DAMIT. IKAW YUNG HAHANAP NG BAGAY SA'KIN, TAPOS AKO NAMAN ANG MAGHAHANAP NG BAGAY SA MAGANDANG ASAWA KOOOO.",
  ],
  closing: [
    'TAPOS PAG MAY NAPILI NA TAYONG DAMIT, MAGPI-PICTURE TAYONG DALAWA PARA MAY ALAALA TAYO NG ISA NA NAMANG MUNTING DATE NATIN. BAKA MAMAYA YUNG PINAKA-EXCITED PA AKO AY HINDI DAHIL SA DAMIT, KUNDI DAHIL ANG KASAMA KO SA PAGPILI AY IKAW.',
    'THANK YOU POO SA MGA MUNTING SANDALI NA KASAMA KITA, KAHIT MAGKALAYO MUNA TAYO. I HOPE THIS LITTLE FITTING ROOM GIVES YOU A MOMENT TO SMILE TOO.',
    'HINDI MO KAILANGANG MADALIIN POO ANG PAGTINGIN DITO. THIS ONE IS JUST FOR YOU, MAHAL KOOOO.',
    'HAPPY 11:11, ANG AKING MAGANDANG CHICAAAAAAA! I LOVEEEEEE YOUUUUUUU SOOOOO MUCHHHHH! MWUAAAAAAAAAAAAAAAA! ❤️',
  ],
  signatureLead: 'Love,',
  signatureName: 'Your CHICOOO',
};

export const EASTER_EGG = {
  label: 'Vintage tag',
  headline: 'MANYOK PALAAAA! HSHSHSHHSSH!',
  note: 'At least tama na po yung napili mong damit, ASAWAAAA.',
};

export function resolveSelection(selection) {
  const top = selection?.top ? TOP_BY_ID[selection.top] || null : null;
  const bottom = selection?.bottom ? BOTTOM_BY_ID[selection.bottom] || BOTTOMS[0] : BOTTOMS[0];
  const finalTouch = selection?.finalTouch ? FOOTWEAR_BY_ID[selection.finalTouch] || null : null;
  const palette = selection?.palette ? PALETTE_BY_ID[selection.palette] || null : null;
  return { top, bottom, finalTouch, palette };
}

export function describeOutfit(selection) {
  const { top, bottom, finalTouch, palette } = resolveSelection(selection);
  const parts = [];
  if (top) parts.push(top.name);
  if (bottom) parts.push(bottom.name);
  if (finalTouch) parts.push(finalTouch.name);
  if (parts.length === 0) return 'Wala pang napiling outfit.';
  const base = parts.join(', ');
  return palette ? `${base}. Matching palette: ${palette.name}.` : `${base}.`;
}
