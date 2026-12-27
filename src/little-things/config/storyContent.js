import { ASSETS } from './experienceConfig.js';

export const STORY_CONTENT = Object.freeze({
  opening: Object.freeze({
    time: '11:11 PM',
    date: 'December 27, 2026',
    title: 'THE LITTLE THINGS I KEEP',
    subtitle: 'A Little Piece of You, Wherever I Go.',
    epigraph:
      'Some moments are small enough to fit in a pocket, yet precious enough to keep in my heart.',
    envelopeTo: 'For Chica',
    envelopeFrom: 'From Your Chico · Dec 27, 2026',
    openPrompt: 'Tap the wax seal to open your letter',
    openButton: 'Open the envelope',
  }),

  chapterOne: Object.freeze({
    eyebrow: 'Chapter One',
    title: 'A Letter of Gratitude',
    postmark: 'DEC 27 · 11:11 PM',
    salutation: 'MY DEAREST CHICAAAA KOOOO,',
    paragraphs: Object.freeze([
      'THANK YOU POO FOR TODAY.',
      'SALAMAT SA MGA SALITANG NAGTURO SAAKIN, SA MGA KWENTONG IBINAHAGI MO, AT SA MGA MUNTING SANDALING PINAGSAMAHAN NATIN.',
      'MAY TAMIS AT MAY PAIT DIN PALA ANG PAGMAMAHAL. ANG TAMIS AY NAPAKASARAP ALALAHANIN, AT ANG PAIT AY MAAARING MAGING MAHALAGANG ARAL.',
      'GUSTO KONG GAMITIN ANG MGA ARAL NA YON PARA MAS MATUTO, LUMAGO, AT MAGING MAS MABUTING TAO SA TULONG AT BIYAYA NG PANGINOON.',
      'MAHAL NA MAHAL KITAAAA, ASAWAAA KOOOO.',
    ]),
    signoff: 'Palaging nagpapasalamat,',
    signature: 'Your Chico',
  }),

  chapterTwo: Object.freeze({
    eyebrow: 'Chapter Two',
    title: 'The Little Memories of Today',
    subtitle:
      'Six small keepsakes gathered from December 27, 2026. Tap any piece to turn it over and read the note tucked behind it.',
    keepsakes: Object.freeze([
      {
        id: 'oatmeal',
        index: '01',
        artifactStyle: 'polaroid',
        stamp: 'MORNING CHAT',
        date: 'Dec 27, 2026',
        title: 'The Sweetest Breakfast',
        shortCaption: 'Our morning conversation about my ridiculously sweet oatmeal.',
        asset: ASSETS.oatmeal,
        backTitle: 'A Sweet Way to Start the Day',
        backNote:
          'Even the simplest morning conversation felt warm because I got to start the day laughing with you about my overly sweet bowl of oatmeal. Nothing makes ordinary mornings feel brighter than sharing them with you.',
        detailTag: 'Morning Memory',
      },
      {
        id: 'royal-pasta',
        index: '02',
        artifactStyle: 'receipt',
        stamp: 'REAL PHOTO · GRAB',
        date: 'Dec 27, 2026',
        title: 'A Royal Little Delivery',
        shortCaption: 'The two Royal Creamy Mushroom Truffle Pasta kits I sent you through Grab.',
        asset: ASSETS.pasta,
        backTitle: 'Two Kits, One Thought of You',
        backNote:
          'Whenever I want to remind you that you are cared for even from afar, small comforts like those two Royal Creamy Mushroom Truffle Pasta kits are my favorite way of saying, “kumain ka na po, mahal ko.”',
        detailTag: 'Grab Keepsake',
        receiptMeta: '2× Royal Creamy Mushroom Truffle Pasta · Dec 27, 2026 · 3:35 PM',
      },
      {
        id: 'chicooobara-photoshoot',
        index: '03',
        artifactStyle: 'photoshoot',
        stamp: 'REAL PHOTOS · 2 SHOTS',
        date: 'Dec 27, 2026',
        title: "CHICOOOBARA's Photoshoot",
        shortCaption:
          'Your adorable photos of the capybara plush sitting beside the pasta — with Naka, the blue-haired doll (naka-nganga!), peeking right behind.',
        asset: ASSETS.chicobaraPasta,
        secondaryAsset: ASSETS.chicobaraBag,
        primaryLabel: 'With the pasta boxes',
        secondaryLabel: 'With the Grab bag',
        backTitle: 'The Most Distinguished Guests',
        backNote:
          'Seeing CHICOOOBARA patiently posing right beside the truffle pasta — with Naka peeking right behind with that adorable naka-nganga expression — melted my heart immediately. You have a gentle way of turning even a quiet lunch into something adorable enough to save forever.',
        detailTag: 'Plushie Frame',
      },
      {
        id: 'birthday-card',
        index: '04',
        artifactStyle: 'folded-card',
        stamp: 'REAL PHOTOS · DEC 7 → DEC 27',
        date: 'Rediscovered Today',
        title: 'A Birthday Card Worth Keeping',
        shortCaption:
          'The Café Mary Grace cheesecake surprise for your mother on December 7, 2026, and the handwritten birthday card you rediscovered today.',
        asset: ASSETS.maryGraceCard,
        secondaryAsset: ASSETS.maryGraceTag,
        primaryLabel: 'Handwritten card',
        secondaryLabel: 'Café Mary Grace tag',
        backTitle: 'Kept Words Never Fade',
        backNote:
          'Finding that handwritten card again today brought back the warmth of your mother’s Café Mary Grace cheesecake surprise on December 7. It reminded me that sincere care lingers long after the celebration ends.',
        detailTag: 'Handwritten Card',
      },
      {
        id: 'alagang-chicooo',
        index: '05',
        artifactStyle: 'linen-tag',
        stamp: 'REAL PHOTO',
        date: 'Kept Close',
        title: 'Alagang Chicooo',
        shortCaption: 'Your affectionate words when you remembered the care items I sent you.',
        asset: ASSETS.alagangChicooo,
        backTitle: 'Remembered with Tenderness',
        backNote:
          'Hearing how warmly you remembered the little care items I sent you made me quietly grateful. It is never about how big a parcel is — it is about letting you feel gently looked after.',
        detailTag: 'Alagang Chicooo',
      },
      {
        id: 'experimental-dinner',
        index: '06',
        artifactStyle: 'recipe-note',
        stamp: 'EVENING STORY',
        date: 'Dec 27, 2026',
        title: 'Our Experimental Dinner',
        shortCaption: 'Your funny story about eating burger patty and sinigang na bangus together.',
        asset: ASSETS.experimentalDinner,
        backTitle: 'Only You Could Pull That Off',
        backNote:
          'Burger patty paired straight with sinigang na bangus — an unexpected culinary masterpiece that genuinely made my night. Someday I want to sit across from you and try all your spontaneous dinner combinations in person.',
        detailTag: 'Dinner Story',
      },
    ]),
  }),

  chapterThree: Object.freeze({
    eyebrow: 'Chapter Three',
    title: 'Packing a Little Piece of You',
    subtitle:
      'Open the travel trunk to see the small treasures tucked beside my things for the road.',
    bannerMessage:
      'SAAN MAN AKO MAKARATING, MAY MUNTING BAHAGI NG PAGMAMAHAL MO NA DALA-DALA KO.',
    luggageTag: 'BANNA · DEC 28–30',
    items: Object.freeze([
      {
        id: 'photobooth',
        label: 'Photobooth Pictures',
        tag: 'Pocket Slot 01',
        asset: ASSETS.photoboothStrip,
        secondaryAsset: ASSETS.photoboothBefore,
        position: 'top-left',
        message:
          'Every time I glance at our photobooth strips, I remember your laughter right behind the curtain. I keep them safely tucked away like proof of my favorite days.',
      },
      {
        id: 'travel-essentials',
        label: 'Travel Essentials',
        tag: 'Pouch Slot 02',
        asset: ASSETS.travelEssentials,
        position: 'top-right',
        message:
          'The travel essentials you gave me carry your thoughtfulness into every mile. Every small thing you prepared makes packing feel like being wrapped in your care.',
      },
      {
        id: 'sunflower-crochet',
        label: 'Sunflower Crochet',
        tag: 'Side Pocket 03',
        asset: ASSETS.sunflowerCrochet,
        position: 'bottom-left',
        message:
          'Your sunflower crochet accessory never wilts — a tiny golden reminder stitched by your hands that always brings warmth wherever I travel.',
      },
      {
        id: 'chicaaabaraaa',
        label: 'CHICAAABARAAA',
        tag: 'Main Compartment 04',
        asset: ASSETS.chicaaabaraaa,
        position: 'bottom-right',
        message:
          'CHICAAABARAAA stays right here with me on the journey — the softest little piece of home, keeping me company until I am back talking to you again.',
      },
    ]),
  }),

  chapterFour: Object.freeze({
    eyebrow: 'Chapter Four',
    title: 'Three Days in Ilocos',
    tripLabel: 'Banna, Ilocos Norte · December 28 – 30, 2026',
    asset: ASSETS.ilocosRoadtrip,
    stops: Object.freeze([
      {
        id: 'day-1',
        date: 'Dec 28',
        label: 'Heading North',
        skyMood: 'morning',
        progress: 0.14,
        note: 'Early light along the road north, quiet thoughts, and a pocket full of things that remind me of you.',
      },
      {
        id: 'day-2',
        date: 'Dec 29',
        label: 'Banna’s Quiet Fields',
        skyMood: 'golden',
        progress: 0.52,
        note: 'Green rice fields, mountain air, and warm countryside sunlight — views I will save to describe to you properly.',
      },
      {
        id: 'day-3',
        date: 'Dec 30',
        label: 'Stories for Home',
        skyMood: 'dusk',
        progress: 0.88,
        note: 'Packing up photos and small stories from the north, grateful to share every moment with you when I return.',
      },
    ]),
    messages: Object.freeze([
      'MAMIMISS KITA SA TATLONG ARAW NA NASA ILOCOS AKO, ASAWAAA KOOOO.',
      'IKUKWENTO KO SAYO YUNG MGA MAGAGANDANG MAKIKITA KO ROON.',
      'SANA SA SUSUNOD, MGA GAMIT NA NATING DALAWA ANG INIHAHANDA KO PARA SA BIYAHE.',
    ]),
  }),

  chapterFive: Object.freeze({
    eyebrow: 'Chapter Five',
    title: 'Our Little Farmhouse',
    conceptBadge: 'Imagined Future Concept',
    disclaimer:
      'An imagined future concept — not an architectural plan. Just a quiet dream of gradually restoring my grandmother’s old house in Banna, Ilocos Norte, if feasible.',
    details: Object.freeze([
      {
        id: 'farmhouse',
        label: 'Rustic Farmhouse',
        caption:
          'Weathered timber, river stone, and warm open windows — gently restoring Lola’s old house so its warmth lives on.',
        asset: ASSETS.farmhouseHero,
      },
      {
        id: 'veranda',
        label: 'Veranda & Coffee',
        caption:
          'A peaceful wooden veranda with two warm ceramic coffee cups side by side, looking out over the hills each morning.',
        asset: ASSETS.farmhouseVeranda,
      },
      {
        id: 'garden',
        label: 'Quiet Garden',
        caption:
          'Blooming garden paths framing the yard with herbs, greenery, and soft afternoon breeze coming off the rice fields.',
        asset: ASSETS.farmhouseHero,
      },
      {
        id: 'kitchen',
        label: 'Spacious Kitchen',
        caption:
          'A warm, unhurried kitchen built for slow breakfasts, shared recipes, and spontaneous experimental dinners.',
        asset: ASSETS.farmhouseInterior,
      },
      {
        id: 'office',
        label: 'Home Office',
        caption:
          'A sunlit wooden study opening onto the garden — a quiet corner to build, write, and dream without rushing.',
        asset: ASSETS.farmhouseInterior,
      },
      {
        id: 'garage',
        label: 'Garage for Choco',
        caption:
          'A covered timber-and-stone side garage resting Choco safely out of the rain, ready whenever the open road calls.',
        asset: ASSETS.farmhouseGarage,
      },
    ]),
    messages: Object.freeze([
      'MAY ISANG MUNTING PANGARAP AKONG GUSTONG BUUIN NANG PAUNTI-UNTI.',
      'ISANG TAHANANG MAY SIMPLENG KALIGAYAHAN, MGA UMAGANG MAGKATABI TAYONG NAGKAKAPE, AT MGA HAPONG TAHIMIK HABANG PINAPANOOD NATIN ANG PAGLUBOG NG ARAW.',
      'HINDI MAN POO AGAD-AGAD, SANA SA TAMANG PANAHON AT SA BIYAYA NG PANGINOON, MARANASAN DIN NATIN YON.',
    ]),
  }),

  finalChapter: Object.freeze({
    eyebrow: 'Final Chapter',
    title: "Tonight's Prayer",
    paragraphs: Object.freeze([
      'DALANGIN KO NGAYONG GABI ANG KAGALINGAN NI PAPA, ANG KALAKASAN NI MAMA, AT ANG MAAYOS NA KALAGAYAN NG BUONG PAMILYA MO.',
      'DALANGIN KO RIN NA BIGYAN KA NG PANGINOON NG MAGINHAWANG PAKIRAMDAM, MAHIMBING NA PAHINGA, AT KAPANATAGAN NG PUSO.',
      'HINDI MO KAILANGANG SUMAGOT SA LIHAM NA ITO, MAHAL KOOOO.',
      'I JUST WANTED TO LEAVE YOU SOMETHING BEAUTIFUL BEFORE THE DAY ENDS.',
    ]),
    closingDeclaration:
      'I LOVEEEEEE YOUUUUUUUU SOOOO MUCHHHHHH ASAWAAAAAAA KOOOOOOO!',
    signoff: 'Always with love,',
    signature: 'Your Chico.',
  }),
});
