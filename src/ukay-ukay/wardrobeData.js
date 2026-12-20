export const WARDROBE_STORAGE_KEY = 'kwento:ukay-ukay:v3';

export const WIZARD_STEPS = [
  { id: 'invitation', number: 0, label: 'Start', shortLabel: 'Start' },
  { id: 'palette', number: 1, label: 'Color palette', shortLabel: 'Palette' },
  { id: 'chico', number: 2, label: 'Para kay Chico', shortLabel: 'Chico' },
  { id: 'chica', number: 3, label: 'Para kay Chica', shortLabel: 'Chica' },
  { id: 'reveal', number: 4, label: 'The reveal', shortLabel: 'Reveal' },
  { id: 'keepsake', number: 5, label: 'Lookbook card', shortLabel: 'Card' },
  { id: 'pocket', number: 6, label: 'Pocket letter', shortLabel: 'Pocket' },
];

export const WIZARD_STEP_BY_ID = Object.fromEntries(WIZARD_STEPS.map(s => [s.id, s]));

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

export const CHICA_CATEGORIES = [
  { id: 'top', label: 'Top / Dress', hint: 'Pili ka ng bagay sa magandang ASAWAAAA ko' },
  { id: 'bottom', label: 'Bottom', hint: 'Paresan natin — o skip kapag naka-dress!' },
  { id: 'finalTouch', label: 'Shoes & Bag', hint: 'Sapatos, bag, o keep it simple' },
];

export const PALETTES = [
  {
    id: 'doomsday-green',
    name: 'Doomsday Green',
    badge: 'Wed · Avengers: Doomsday',
    colors: [
      { label: 'Doomsday forest', hex: '#1F3D2B' },
      { label: 'Deep emerald', hex: '#365A42' },
      { label: 'Warm ivory', hex: '#F5EFE4' },
    ],
    note: 'GREEN NA GREEN PARA SA WEDNESDAY CINEMA DATE NATIN! Doctor Doom-inspired matching couple outfits, ASAWAAAA! HSHSHSHHSSH!',
  },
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

export const TOPS = [
  {
    id: 'doomsday-classic-polo',
    category: 'top',
    name: 'Doomsday Green Classic Polo',
    shortNote: 'Avengers: Doomsday twin set.',
    image: '/scenes/ukay-ukay-doomsday-chico-classic-polo.webp',
    width: 768,
    height: 768,
    isSquare: true,
    alt: 'Deep forest-green classic button-front long-sleeve polo shirt hanging on a wooden hanger against a warm sunlit terracotta wall.',
    reaction: 'DOOMSDAY GREEN CLASSIC POLO, APPROVED! Ready na po tayo sa Wednesday Avengers: Doomsday movie date natin!',
    letterLine:
      'Doomsday Green Classic Polo ang pinili mo po! Panalo na agad ang matching Avengers: Doomsday cinema date outfit natin, ASAWAAAA!',
    swatches: ['#1F3D2B', '#31543E', '#14291C'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'doomsday-linen',
    category: 'top',
    name: 'Doomsday Green Linen',
    shortNote: 'Airy Doctor Doom green linen.',
    image: '/scenes/ukay-ukay-doomsday-chico-linen.webp',
    width: 627,
    height: 627,
    isSquare: true,
    alt: 'Deep emerald-forest vintage linen long-sleeve button shirt hanging on a wooden hanger against a warm sunlit terracotta wall.',
    reaction: 'ANG PRESKO AT ANG GWAPO! Bagay na bagay sa sinehan at sa holding hands natin sa Wednesday, ASAWAAAA!',
    letterLine:
      'Doomsday Green Linen ang pinili mo po! Ang presko at ang sweet — ready na akong tumabi sa’yo sa sinehan!',
    swatches: ['#20402C', '#3B6348', '#152B1D'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'doomsday-mandarin',
    category: 'top',
    name: 'Doomsday Green Mandarin Collar',
    shortNote: 'Sharp minimalist cinema look.',
    image: '/scenes/ukay-ukay-doomsday-chico-mandarin.webp',
    width: 627,
    height: 627,
    isSquare: true,
    alt: 'Deep forest-green mandarin-collar long-sleeve button shirt hanging on a wooden hanger against a warm sunlit terracotta wall.',
    reaction: 'WHOA, CLEAN NA CLEAN! Parang main character couple tayo sa Avengers: Doomsday premiere, ASAWAAAA!',
    letterLine:
      'Doomsday Green Mandarin Collar ang pinili mo po! Sharp, clean, at bagay na bagay sa matching look natin sa Wednesday!',
    swatches: ['#1C3827', '#355741', '#112418'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'doomsday-knit-polo',
    category: 'top',
    name: 'Doomsday Green Knit Polo',
    shortNote: 'Cozy dark-emerald movie knit.',
    image: '/scenes/ukay-ukay-doomsday-chico-knit-polo.webp',
    width: 627,
    height: 627,
    isSquare: true,
    alt: 'Deep forest-green fine-knit long-sleeve button polo sweater hanging on a wooden hanger against a warm sunlit terracotta wall.',
    reaction: 'ANG COZY SA LAMIG NG SINEHAN! Handa na po akong mag-share ng jacket at popcorn sa’yo, ASAWAAAA!',
    letterLine:
      'Doomsday Green Knit Polo ang pinili mo po! Cozy na cozy para sa malamig na sinehan habang katabi kita!',
    swatches: ['#1B3624', '#2F4F39', '#0F2115'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'doomsday-corduroy',
    category: 'top',
    name: 'Doomsday Green Corduroy',
    shortNote: 'Rich textured overshirt.',
    image: '/scenes/ukay-ukay-doomsday-chico-corduroy.webp',
    width: 627,
    height: 627,
    isSquare: true,
    alt: 'Deep forest-green ribbed corduroy long-sleeve overshirt with twin chest pockets hanging on a wooden hanger against a warm sunlit terracotta wall.',
    reaction: 'CORDUROY IN DOOMSDAY GREEN?! STOP NA ANG FASHION SHOW — PANALO NA TAYO, ASAWAAAA! HSHSHSHHSSH!',
    letterLine:
      'Doomsday Green Corduroy ang pinili mo po! Extra pogi na ako dahil sa stylist kong maganda!',
    swatches: ['#1E3926', '#35573F', '#122417'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'forest',
    category: 'top',
    name: 'Forest green long sleeves',
    shortNote: 'Classic Doomsday green layer.',
    image: '/scenes/ukay-ukay-top-forest.webp',
    width: 512,
    height: 1024,
    alt: 'Deep forest-green vintage cotton long-sleeve overshirt hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'FOREST GREEN LONG SLEEVES, APPROVED! Bagay sa white pants at sa Wednesday movie date natin!',
    letterLine:
      'Forest green long sleeves ang pinili mo po! Ready na akong tumabi sa’yo sa sinehan na naka-matching green tayo, ASAWAAAA!',
    swatches: ['#36593F', '#53785B', '#243C2A'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'sage-polo',
    category: 'top',
    name: 'Sage knit polo',
    shortNote: 'Soft sage textured knit.',
    image: '/scenes/ukay-ukay-top-sage-polo.webp',
    width: 512,
    height: 1024,
    alt: 'Muted sage-green textured knit short-sleeve polo shirt hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'Ang clean at ang fresh ng sage knit polo! Bagay sa chill gala at coffee date natin!',
    letterLine:
      'Sage knit polo ang pinili mo po! Ang fresh at ang relaxed ng date look natin, ASAWAAAA!',
    swatches: ['#7D8C78', '#A3B09E', '#4F5C4B'],
    palettes: ['olive-stone'],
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
    palettes: ['olive-stone'],
  },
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
    palettes: ['navy-oatmeal'],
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
    palettes: ['coffee-cream', 'navy-oatmeal'],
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
    palettes: ['coffee-cream', 'olive-stone'],
  },
];

export const BOTTOMS = [
  {
    id: 'ivory',
    category: 'bottom',
    name: 'Warm ivory wide pants',
    shortNote: 'White/ivory Doomsday pair.',
    image: '/scenes/ukay-ukay-bottom-ivory.webp',
    width: 640,
    height: 800,
    alt: 'Relaxed warm ivory pleated wide-leg cotton trousers hanging against a warm terracotta wall.',
    swatches: ['#ECE3D3', '#D4C5AE', '#9C8D78'],
    palettes: ['doomsday-green', 'coffee-cream', 'navy-oatmeal'],
  },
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
    palettes: ['coffee-cream', 'olive-stone', 'navy-oatmeal'],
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
    palettes: ['doomsday-green', 'navy-oatmeal'],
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
    palettes: ['doomsday-green', 'coffee-cream', 'olive-stone'],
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
    palettes: ['doomsday-green', 'coffee-cream', 'navy-oatmeal', 'olive-stone'],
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
    palettes: ['coffee-cream', 'olive-stone'],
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
    palettes: ['doomsday-green', 'navy-oatmeal', 'olive-stone'],
  },
];

// Chica's curated vintage wardrobe — 19 bespoke photorealistic terracotta-wall WebPs
export const CHICA_TOPS = [
  {
    id: 'chica-doomsday-classic-polo',
    category: 'top',
    name: 'Doomsday Green Classic Polo',
    shortNote: 'Avengers: Doomsday twin set.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-doomsday-chica-classic-polo.webp',
    width: 768,
    height: 768,
    alt: 'Tailored deep forest-green women’s classic button-front long-sleeve shirt hanging on a wooden hanger against a warm sunlit terracotta wall.',
    reaction: 'MATCHING NA MATCHING SA DOOMSDAY GREEN CLASSIC POLO KO! Napakaganda ng official stylist ko, ASAWAAAA!',
    swatches: ['#1F3D2B', '#31543E', '#14291C'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'chica-doomsday-linen',
    category: 'top',
    name: 'Doomsday Green Linen',
    shortNote: 'Soft puff-sleeve linen top.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-doomsday-chica-linen.webp',
    width: 627,
    height: 627,
    alt: 'Tailored deep forest-green women’s linen button-front shirt with gentle lantern sleeves hanging against a warm sunlit terracotta wall.',
    reaction: 'GRABE YUNG GANDA! Bagay na bagay sa Wednesday cinema date natin — sobrang classy ng ASAWAAAA ko!',
    swatches: ['#20402C', '#3B6348', '#152B1D'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'chica-doomsday-mandarin',
    category: 'top',
    name: 'Doomsday Green Mandarin Collar',
    shortNote: 'Minimalist tailored emerald.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-doomsday-chica-mandarin.webp',
    width: 627,
    height: 627,
    alt: 'Tailored deep forest-green women’s mandarin-collar long-sleeve blouse hanging on a wooden hanger against a warm sunlit terracotta wall.',
    reaction: 'ANG ELEGANT AT ANG CUTE! Twin na twin sa mandarin collar look ko para sa Avengers: Doomsday!',
    swatches: ['#1C3827', '#355741', '#112418'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'chica-doomsday-knit-polo',
    category: 'top',
    name: 'Doomsday Green Knit Polo',
    shortNote: 'Cozy fitted emerald knit.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-doomsday-chica-knit-polo.webp',
    width: 627,
    height: 627,
    alt: 'Fitted deep forest-green women’s fine-knit long-sleeve button polo sweater hanging against a warm sunlit terracotta wall.',
    reaction: 'ANG SOFT AT ANG COZY! Ready na po tayong manood nang magkayakap sa sinehan, ASAWAAAA!',
    swatches: ['#1B3624', '#2F4F39', '#0F2115'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'chica-doomsday-corduroy',
    category: 'top',
    name: 'Doomsday Green Corduroy',
    shortNote: 'Cropped emerald overshirt.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-doomsday-chica-corduroy.webp',
    width: 627,
    height: 627,
    alt: 'Tailored deep forest-green women’s cropped ribbed corduroy button overshirt hanging against a warm sunlit terracotta wall.',
    reaction: 'STOP NA ANG FASHION SHOW — MATCHING CORDUROY SA AVENGERS: DOOMSDAY! SOBRANG GANDA MOOO, ASAWAAAA!',
    swatches: ['#1E3926', '#35573F', '#122417'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'chica-green-white',
    category: 'top',
    name: 'Green & white long sleeves',
    shortNote: 'Matching Doomsday stripes.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-chica-green-white.webp',
    width: 512,
    height: 512,
    alt: 'Vintage warm-cream and forest-green striped raglan long-sleeve top hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'HALLAAA! YAN NA YUNG GREEN & WHITE LONG SLEEVES MO PARA SA WEDNESDAY, ASAWAAAA! MATCHING NA MATCHING TAYO!',
    swatches: ['#3B5A45', '#F3EBDC', '#4C6E56'],
    palettes: ['doomsday-green'],
  },
  {
    id: 'chica-dress',
    category: 'top',
    name: 'Sage floral midi dress',
    shortNote: 'Airy one-piece sundress.',
    isOnePiece: true,
    isSquare: true,
    image: '/scenes/ukay-ukay-chica-dress.webp',
    width: 512,
    height: 512,
    alt: 'Airy muted sage-green vintage cotton-linen floral midi sundress with puff sleeves and collar hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'STOP NA POOO ANG FASHION SHOW — PANALO NA ANG MAGANDANG CHICAAAAAAA KOOOO! Bagay na bagay!',
    swatches: ['#8FA086', '#E9E2D2', '#5B6854'],
    palettes: ['doomsday-green', 'olive-stone'],
  },
  {
    id: 'chica-green-tee',
    category: 'top',
    name: 'Sage green top shirt',
    shortNote: 'Comfy casual sage tee.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-chica-green-tee.webp',
    width: 512,
    height: 512,
    alt: 'Relaxed sage-green vintage cotton pocket tee hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'ANG PRESKO AT ANG CUTE! Ready na po tayong mag-chill date na magkatabi!',
    swatches: ['#7C9278', '#90A68B', '#53664F'],
    palettes: ['olive-stone'],
  },
  {
    id: 'chica-cardigan',
    category: 'top',
    name: 'Buttercream cardigan',
    shortNote: 'Soft cozy knit layers.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-chica-cardigan.webp',
    width: 512,
    height: 512,
    alt: 'Soft buttercream vintage cropped ribbed-knit button cardigan hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'ANG CUTE CUTE MOOO! Sobrang bagay sa magandang ASAWAAAA ko, parang gusto kitang yakapin agad!',
    swatches: ['#F3E8CE', '#D9C8A6', '#8C6E52'],
    palettes: ['coffee-cream', 'navy-oatmeal'],
  },
  {
    id: 'chica-blouse',
    category: 'top',
    name: 'Terracotta linen blouse',
    shortNote: 'Tie-front romantic puff sleeve.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-chica-blouse.webp',
    width: 512,
    height: 512,
    alt: 'Muted terracotta vintage linen tie-front puff-sleeve blouse hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'NAPAKAGANDA NG ASAWAAAA KOOOO! Parang pang-golden hour coffee date nating dalawa!',
    swatches: ['#C27D6D', '#A35E52', '#E5C6BC'],
    palettes: ['coffee-cream', 'olive-stone'],
  },
  {
    id: 'chica-navy-knit',
    category: 'top',
    name: 'Navy striped knit top',
    shortNote: 'Cozy Breton-stripe knit.',
    isOnePiece: false,
    isSquare: true,
    image: '/scenes/ukay-ukay-chica-navy-knit.webp',
    width: 512,
    height: 512,
    alt: 'Vintage deep-navy and oatmeal Breton-striped fine-knit long-sleeve sweater hanging on a wooden hanger against a warm terracotta wall.',
    reaction: 'ANG LINIS AT ANG SWEET! Twin na twin kayo ng navy quarter zip look ko, ASAWAAAA!',
    swatches: ['#263246', '#ECE2CF', '#1F293B'],
    palettes: ['navy-oatmeal'],
  },
];

export const CHICA_BOTTOMS = [
  {
    id: 'chica-skirt-ivory',
    category: 'bottom',
    name: 'Ivory flowy midi skirt',
    shortNote: 'Soft pleated cotton-linen.',
    image: '/scenes/ukay-ukay-chica-skirt-ivory.webp',
    width: 512,
    height: 768,
    alt: 'Flowy warm ivory pleated vintage cotton-linen midi skirt hanging on a wooden clip hanger against a warm terracotta wall.',
    swatches: ['#F5EFE2', '#DFD3BE', '#A89780'],
    palettes: ['doomsday-green', 'coffee-cream', 'navy-oatmeal'],
  },
  {
    id: 'chica-pants-ivory',
    category: 'bottom',
    name: 'Cream wide trousers',
    shortNote: 'Twin match with Chico’s pants.',
    image: '/scenes/ukay-ukay-chica-pants-ivory.webp',
    width: 512,
    height: 768,
    alt: 'High-waist warm ivory tailored wide-leg trousers hanging on a wooden clip hanger against a warm terracotta wall.',
    swatches: ['#F3ECE0', '#D5C8B2', '#9C7E5D'],
    palettes: ['doomsday-green', 'coffee-cream', 'navy-oatmeal', 'olive-stone'],
  },
  {
    id: 'chica-jeans',
    category: 'bottom',
    name: 'Vintage wide-leg jeans',
    shortNote: 'Relaxed light-wash denim.',
    image: '/scenes/ukay-ukay-chica-jeans.webp',
    width: 512,
    height: 768,
    alt: 'High-waisted light-wash vintage wide-leg blue denim jeans hanging on a wooden clip hanger against a warm terracotta wall.',
    swatches: ['#7F9AB5', '#A4BDD4', '#4A637D'],
    palettes: ['doomsday-green', 'navy-oatmeal'],
  },
  {
    id: 'chica-skirt-mocha',
    category: 'bottom',
    name: 'Mocha corduroy skirt',
    shortNote: 'Warm button-front A-line.',
    image: '/scenes/ukay-ukay-chica-skirt-mocha.webp',
    width: 512,
    height: 768,
    alt: 'Warm mocha-brown vintage corduroy button-front A-line midi skirt with front pockets hanging against a warm terracotta wall.',
    swatches: ['#704A34', '#94674C', '#4A2F20'],
    palettes: ['coffee-cream', 'olive-stone'],
  },
];

export const CHICA_FINAL_TOUCH = [
  {
    id: 'chica-sneakers',
    category: 'finalTouch',
    name: 'Matching off-white sneakers',
    shortNote: 'Twin cinema-date pair.',
    image: '/scenes/ukay-ukay-chica-sneakers.webp',
    width: 627,
    height: 627,
    alt: 'Minimalist vintage off-white leather low-top sneakers placed on a sunlit warm terracotta surface.',
    swatches: ['#F3EDE1', '#D9CBB8', '#A69580'],
    palettes: ['doomsday-green', 'navy-oatmeal', 'olive-stone'],
  },
  {
    id: 'chica-ballet',
    category: 'finalTouch',
    name: 'Cream ballet flats',
    shortNote: 'Delicate soft bow detail.',
    image: '/scenes/ukay-ukay-chica-ballet.webp',
    width: 627,
    height: 627,
    alt: 'Soft warm ivory vintage leather ballet flat shoes with delicate bows on a sunlit warm terracotta surface.',
    swatches: ['#F2E8D8', '#D9CBB6', '#9C8872'],
    palettes: ['doomsday-green', 'coffee-cream', 'navy-oatmeal'],
  },
  {
    id: 'chica-maryjanes',
    category: 'finalTouch',
    name: 'Espresso Mary Janes',
    shortNote: 'Sweet vintage leather flats.',
    image: '/scenes/ukay-ukay-chica-maryjanes.webp',
    width: 627,
    height: 627,
    alt: 'Classic dark espresso-brown vintage leather Mary Jane flat shoes with gold buckles on a sunlit warm terracotta surface.',
    swatches: ['#462A20', '#6B4435', '#D6B185'],
    palettes: ['coffee-cream', 'olive-stone'],
  },
  {
    id: 'chica-tote',
    category: 'finalTouch',
    name: 'Woven vintage tote',
    shortNote: 'Sweet café-date carryall.',
    image: '/scenes/ukay-ukay-chica-tote.webp',
    width: 627,
    height: 627,
    alt: 'Charming vintage woven straw and cognac-leather mini tote handbag on a sunlit warm terracotta surface.',
    swatches: ['#CFA97E', '#8F5835', '#5C3822'],
    palettes: ['doomsday-green', 'coffee-cream', 'olive-stone'],
  },
];

export const PALETTE_PRESETS = {
  'doomsday-green': {
    top: 'doomsday-classic-polo',
    bottom: 'ivory',
    finalTouch: 'white-sneakers',
    chicaTop: 'chica-doomsday-classic-polo',
    chicaBottom: 'chica-skirt-ivory',
    chicaFinalTouch: 'chica-sneakers',
    palette: 'doomsday-green',
  },
  'coffee-cream': {
    top: 'mocha',
    bottom: 'taupe',
    finalTouch: 'brown-shoes',
    chicaTop: 'chica-blouse',
    chicaBottom: 'chica-skirt-mocha',
    chicaFinalTouch: 'chica-maryjanes',
    palette: 'coffee-cream',
  },
  'navy-oatmeal': {
    top: 'navy',
    bottom: 'ivory',
    finalTouch: 'white-sneakers',
    chicaTop: 'chica-navy-knit',
    chicaBottom: 'chica-pants-ivory',
    chicaFinalTouch: 'chica-ballet',
    palette: 'navy-oatmeal',
  },
  'olive-stone': {
    top: 'olive',
    bottom: 'dark',
    finalTouch: 'black-sneakers',
    chicaTop: 'chica-dress',
    chicaBottom: 'chica-pants-ivory',
    chicaFinalTouch: 'chica-tote',
    palette: 'olive-stone',
  },
};

export const COUPLE_MATCH_FOR_TOP = {
  'doomsday-classic-polo': {
    chicaTop: 'chica-doomsday-classic-polo',
    chicaBottom: 'chica-skirt-ivory',
    chicaFinalTouch: 'chica-sneakers',
    palette: 'doomsday-green',
  },
  'doomsday-linen': {
    chicaTop: 'chica-doomsday-linen',
    chicaBottom: 'chica-pants-ivory',
    chicaFinalTouch: 'chica-ballet',
    palette: 'doomsday-green',
  },
  'doomsday-mandarin': {
    chicaTop: 'chica-doomsday-mandarin',
    chicaBottom: 'chica-skirt-ivory',
    chicaFinalTouch: 'chica-ballet',
    palette: 'doomsday-green',
  },
  'doomsday-knit-polo': {
    chicaTop: 'chica-doomsday-knit-polo',
    chicaBottom: 'chica-jeans',
    chicaFinalTouch: 'chica-sneakers',
    palette: 'doomsday-green',
  },
  'doomsday-corduroy': {
    chicaTop: 'chica-doomsday-corduroy',
    chicaBottom: 'chica-pants-ivory',
    chicaFinalTouch: 'chica-sneakers',
    palette: 'doomsday-green',
  },
  'sage-polo': {
    chicaTop: 'chica-green-tee',
    chicaBottom: 'chica-pants-ivory',
    chicaFinalTouch: 'chica-sneakers',
    palette: 'olive-stone',
  },
  forest: {
    chicaTop: 'chica-green-white',
    chicaBottom: 'chica-skirt-ivory',
    chicaFinalTouch: 'chica-sneakers',
    palette: 'doomsday-green',
  },
  olive: {
    chicaTop: 'chica-dress',
    chicaBottom: 'chica-pants-ivory',
    chicaFinalTouch: 'chica-tote',
    palette: 'olive-stone',
  },
  navy: {
    chicaTop: 'chica-navy-knit',
    chicaBottom: 'chica-pants-ivory',
    chicaFinalTouch: 'chica-ballet',
    palette: 'navy-oatmeal',
  },
  cream: {
    chicaTop: 'chica-cardigan',
    chicaBottom: 'chica-skirt-ivory',
    chicaFinalTouch: 'chica-ballet',
    palette: 'coffee-cream',
  },
  mocha: {
    chicaTop: 'chica-blouse',
    chicaBottom: 'chica-skirt-mocha',
    chicaFinalTouch: 'chica-maryjanes',
    palette: 'coffee-cream',
  },
};

export const SURPRISE_LOOKS = [
  { ...PALETTE_PRESETS['doomsday-green'] },
  {
    top: 'doomsday-corduroy',
    bottom: 'ivory',
    finalTouch: 'white-sneakers',
    palette: 'doomsday-green',
    chicaTop: 'chica-doomsday-corduroy',
    chicaBottom: 'chica-pants-ivory',
    chicaFinalTouch: 'chica-sneakers',
  },
  {
    top: 'doomsday-mandarin',
    bottom: 'dark',
    finalTouch: 'black-sneakers',
    palette: 'doomsday-green',
    chicaTop: 'chica-doomsday-mandarin',
    chicaBottom: 'chica-skirt-ivory',
    chicaFinalTouch: 'chica-ballet',
  },
  { ...PALETTE_PRESETS['coffee-cream'] },
  { ...PALETTE_PRESETS['navy-oatmeal'] },
  { ...PALETTE_PRESETS['olive-stone'] },
];

export const DEFAULT_SELECTION = {
  top: null,
  bottom: 'taupe',
  finalTouch: 'white-sneakers',
  palette: null,
  chicaTop: null,
  chicaBottom: 'chica-skirt-ivory',
  chicaFinalTouch: 'chica-sneakers',
};

export const TOP_BY_ID = Object.fromEntries(TOPS.map(item => [item.id, item]));
export const BOTTOM_BY_ID = Object.fromEntries(BOTTOMS.map(item => [item.id, item]));
export const FOOTWEAR_BY_ID = Object.fromEntries(FOOTWEAR.map(item => [item.id, item]));
export const CHICA_TOP_BY_ID = Object.fromEntries(CHICA_TOPS.map(item => [item.id, item]));
export const CHICA_BOTTOM_BY_ID = Object.fromEntries(CHICA_BOTTOMS.map(item => [item.id, item]));
export const CHICA_FINAL_TOUCH_BY_ID = Object.fromEntries(
  CHICA_FINAL_TOUCH.map(item => [item.id, item]),
);
export const PALETTE_BY_ID = Object.fromEntries(PALETTES.map(item => [item.id, item]));

export function filterByPalette(items, paletteId, showAll = false) {
  if (!paletteId || showAll) return items;
  return items.filter(item => item.palettes?.includes(paletteId));
}

export function isItemInPalette(item, paletteId) {
  if (!paletteId) return true;
  if (!item) return false;
  return Boolean(item.palettes?.includes(paletteId));
}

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

export const KEEPSAKE_THEMES = [
  {
    id: 'ivory',
    name: 'Editorial Ivory',
    shortName: 'Ivory',
    swatch: '#FFF8EE',
    accent: '#9C534E',
    paper: '#FFF8EE',
    washA: 'rgba(233, 188, 144, 0.18)',
    washB: 'rgba(244, 233, 218, 0.44)',
    border: '#D8C4AF',
    innerBorder: 'rgba(156, 83, 78, 0.36)',
    ink: '#2B1C1B',
    muted: '#755E57',
    sub: '#9C534E',
    mat: '#FFFFFF',
    tileBg: '#F4E9DA',
  },
  {
    id: 'noir',
    name: 'Noir Film',
    shortName: 'Noir',
    swatch: '#241618',
    accent: '#E9BC90',
    paper: '#241618',
    washA: 'rgba(185, 128, 98, 0.22)',
    washB: 'rgba(18, 10, 12, 0.55)',
    border: 'rgba(233, 188, 144, 0.45)',
    innerBorder: 'rgba(233, 188, 144, 0.28)',
    ink: '#FFF8EE',
    muted: '#D9C4B0',
    sub: '#E9BC90',
    mat: '#FFF8EE',
    tileBg: '#332023',
  },
  {
    id: 'sage',
    name: 'Doomsday Sage',
    shortName: 'Sage',
    swatch: '#E9EFE4',
    accent: '#3D5A45',
    paper: '#EDF1E8',
    washA: 'rgba(134, 155, 132, 0.20)',
    washB: 'rgba(220, 228, 214, 0.46)',
    border: '#B9C6B3',
    innerBorder: 'rgba(61, 90, 69, 0.34)',
    ink: '#213226',
    muted: '#546658',
    sub: '#3D5A45',
    mat: '#FFFFFF',
    tileBg: '#E0E8DA',
  },
];

export const KEEPSAKE_THEME_BY_ID = Object.fromEntries(KEEPSAKE_THEMES.map(t => [t.id, t]));

export const KEEPSAKE_CAPTIONS = [
  'Para sa susunod nating munting gala. — Chico',
  'Wed · Avengers: Doomsday Cinema Date',
  'Official Stylist: My Lovely CHICAAAA',
  '11:11 · Matching tayo, ASAWAAAA!',
];

export function resolveSelection(selection) {
  const top = selection?.top ? TOP_BY_ID[selection.top] || null : null;
  const bottom = selection?.bottom ? BOTTOM_BY_ID[selection.bottom] || BOTTOMS[0] : BOTTOMS[0];
  const finalTouch = selection?.finalTouch ? FOOTWEAR_BY_ID[selection.finalTouch] || null : null;
  const palette = selection?.palette ? PALETTE_BY_ID[selection.palette] || null : null;

  const chicaTop = selection?.chicaTop ? CHICA_TOP_BY_ID[selection.chicaTop] || null : null;
  const isOnePiece = Boolean(chicaTop?.isOnePiece);
  const chicaBottom = isOnePiece
    ? null
    : selection?.chicaBottom
      ? CHICA_BOTTOM_BY_ID[selection.chicaBottom] || CHICA_BOTTOMS[0]
      : CHICA_BOTTOMS[0];
  const chicaFinalTouch = selection?.chicaFinalTouch
    ? CHICA_FINAL_TOUCH_BY_ID[selection.chicaFinalTouch] || null
    : null;

  return {
    top,
    bottom,
    finalTouch,
    palette,
    chica: {
      top: chicaTop,
      bottom: chicaBottom,
      finalTouch: chicaFinalTouch,
      isOnePiece,
      active: Boolean(chicaTop),
    },
  };
}

export function describeOutfit(selection) {
  const { top, bottom, finalTouch, palette, chica } = resolveSelection(selection);
  const chicoParts = [];
  if (top) chicoParts.push(top.name);
  if (bottom) chicoParts.push(bottom.name);
  if (finalTouch) chicoParts.push(finalTouch.name);

  const segments = [];
  if (chicoParts.length) segments.push(`Chico: ${chicoParts.join(', ')}`);

  if (chica.active) {
    const chicaParts = [chica.top.name];
    if (chica.bottom) chicaParts.push(chica.bottom.name);
    if (chica.finalTouch) chicaParts.push(chica.finalTouch.name);
    segments.push(`Chica: ${chicaParts.join(', ')}`);
  }

  if (segments.length === 0) return 'Wala pang napiling outfit.';
  const base = segments.join(' | ');
  return palette ? `${base}. Matching palette: ${palette.name}.` : `${base}.`;
}
