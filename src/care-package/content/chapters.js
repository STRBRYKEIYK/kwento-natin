import { mediaUrl } from '../../media.js';

export const ARRIVAL_COPY = {
  eyebrow: 'EXCLUSIVELY FOR MY CHICAAAA · SPECIAL 11:11 PM',
  title: 'Alagang Chicooo',
  subtitle: 'Little Packages, Endless Love.',
  tagline: 'Bawat padala, may kwento.',
  parcelLabel: 'For my Chicaaa',
  openCta: 'Buksan ang Archive',
  dedication:
    'SA BAWAT MUNTING PADALA, ASAWAAAA KOOOO, ANG GUSTO KO LANG AY MARAMDAMAN MONG NAALALA AT MAHAL NA MAHAL KITAAAA.',
  intro:
    'Because even from miles away, I want you to feel cared for. Every parcel here holds why I sent it, what reached your hands, how you reacted, and the little memories that stayed with us.',
};

export const CARE_CHAPTERS = [
  {
    id: 'oct-02-first-package',
    number: '01',
    kind: 'delivery',
    kindLabel: 'CARE PACKAGE',
    dateIso: '2026-10-02',
    dateLabel: 'October 2, 2026',
    stamp: 'OCT 02',
    title: 'The First Care Package',
    subtitle: 'Two deliveries while you were resting',
    origin: 'Ever Supermarket – Pandacan & Watsons – Newton Plaza',
    isNamesake: false,
    verifiedContents: [
      'KoolFever cooling sheets (Adults)',
      'Pocari Sweat 2L',
      'Strepsils lozenges',
      'Vicks VapoRub',
      'Ever Supermarket – Pandacan order',
    ],
    story:
      'Noong hapon ng October 2, sinabi mong masama ang pakiramdam mo at nahihilo ka habang nag-eedit. Hindi ko kayang makita kang nahihirapan nang mag-isa, kaya pinagsabay ko ang Ever Supermarket at Watsons para pagkagising mo, may naghihintay nang alaga sa pinto ninyo.',
    quotes: [
      {
        speaker: 'Chicooo',
        time: '3:40 PM',
        text: 'DO YOUU NEED ANYTHING ASAWAAA KO? KISSPIRIN? YAKAPSUL?',
      },
      {
        speaker: 'Chicaaa',
        time: '5:05 PM',
        text: 'So thoughtful ng asawankoo🥺😭',
      },
      {
        speaker: 'Chicaaa',
        time: '5:06 PM',
        text: 'THANK YOUUUUUU FOR THESE PO🥺😭😭😭',
      },
    ],
    photos: [
      {
        id: 'ch01-watsons',
        src: mediaUrl('/assets/care-package/ch01-oct02-watsons.jpg'),
        alt: 'Watsons Newton Plaza paper bag beside KoolFever, a 2-liter Pocari Sweat bottle, Strepsils, and Vicks VapoRub on a wooden table.',
        caption: 'Watsons – Newton Plaza · KoolFever, Pocari Sweat 2L, Strepsils & Vicks',
        timestampLabel: 'Oct 2, 2026 · 5:05 PM',
      },
    ],
    missingPhotoNote: 'Two additional Oct 2 photos (4:30 PM & Ever Supermarket album pair) are still waiting to be recovered.',
  },
  {
    id: 'oct-04-mini-package',
    number: '02',
    kind: 'delivery',
    kindLabel: 'MINI CARE PACKAGE',
    dateIso: '2026-10-04',
    dateLabel: 'October 4, 2026',
    stamp: 'OCT 04',
    title: 'Mini Care Package',
    subtitle: 'Heat patches, Buscopan Venus & the reused Friday note',
    origin: 'Watsons – Newton Plaza',
    isNamesake: false,
    verifiedContents: [
      'Two packs of HeatRelief Menstrual Patch',
      'Buscopan Venus (4 tablets)',
      'A reused get-well-soon delivery note from Friday',
    ],
    story:
      'Kahit Linggo at nasa church ako noon, nag-research pa rin ako ng pinaka-kailangan mo. Nagpadala ako ng heat patches at Buscopan Venus—at nakakatawa pa kasi nakalimutan kong palitan yung Friday get-well note sa Grab. Kinabukasan, sinabi mong ang laking tulong noon sa’yo.',
    quotes: [
      {
        speaker: 'Chicooo',
        time: '4:53 PM',
        text: 'MINI CARE PACKAGE FORRR YOUUU ASAWAAAAAA',
      },
      {
        speaker: 'Chicaaa',
        time: '5:28 PM',
        text: 'PAGALING DAW AKO? HSHSHSHHAHAHAAHA AKA NOTE RAW',
      },
      {
        speaker: 'Chicooo',
        time: '5:30 PM',
        text: 'I LOVE YOUUU ASAWAAA KOOO ACTUALLY YUN YUNG NOTE NUNG FRIDAY DI KO NA CHANGE HAHAHAHSHHSHS',
      },
      {
        speaker: 'Chicaaa',
        time: 'Oct 5 · 12:58 PM',
        text: 'OKAY NAMAN ASAWAAAA ANG HELPFUL PO NUNG BINILI MO PO',
      },
    ],
    photos: [
      {
        id: 'ch02-watsons',
        src: mediaUrl('/assets/care-package/ch02-oct04-watsons.jpg'),
        alt: 'Watsons brown paper bag dated 10/04/26 with two HeatRelief Menstrual Patch packs and a box of Buscopan Venus.',
        caption: 'Watsons bag · HeatRelief patches & Buscopan Venus',
        timestampLabel: 'Oct 4, 2026 · 6:46 PM',
      },
    ],
    missingPhotoNote: 'One album companion photo (6:46:44 PM) is still waiting to be recovered.',
  },
  {
    id: 'oct-21-comfort-food',
    number: '03',
    kind: 'comfort',
    kindLabel: 'COMFORT FOOD',
    dateIso: '2026-10-21',
    dateLabel: 'October 21, 2026',
    stamp: 'OCT 21',
    title: 'Five Cheeseburgers & A Coincidence',
    subtitle: 'Comfort meryenda when your appetite felt off',
    origin: 'McDonald’s – Sta. Ana Manila',
    isNamesake: false,
    verifiedContents: [
      'Five cheeseburgers & fries for your family',
      'Coincidentally matched by Papa bringing home five cheeseburgers too',
    ],
    story:
      'Sabi mo noon, parang wala kang panlasa sa meryenda at hindi mo alam ang kakainin mo. Nagpadala ako ng limang cheeseburger mula sa McDonald’s Sta. Ana—tapos pagka-order ko, nagulat ako dahil may limang cheeseburger din pala na dala si Papa sa bahay. Para bang sabay tayong nag-meryenda.',
    quotes: [
      {
        speaker: 'Chicaaa',
        time: '5:32 PM',
        text: 'Thank youuu, Chicooo!!! 🥹♥️♥️',
      },
      {
        speaker: 'Chicooo',
        time: '5:46 PM',
        text: 'BUMILI PO AKO 5 SAINYOOO TAPOS MAY LIMA RING CHEESE BURGER DITOOO SHSHSHHSHSHS',
      },
      {
        speaker: 'Chicaaa',
        time: '6:06 PM',
        text: "LIKE KUNG ANO MAN O KUNG PAANO MO'KO ALAGAAN PAG MAGKASAMA GANUN MO'KO ALAGAAN DIN SA MALAYO 🥺",
      },
    ],
    photos: [],
    missingPhotoNote: 'A little memory still to be added — Oct 21 photos (5:25:24 PM & 5:32:56 PM) have not been recovered yet.',
  },
  {
    id: 'nov-05-truffle-pasta',
    number: '04',
    kind: 'cooking',
    kindLabel: 'COOKING TOGETHER',
    dateIso: '2026-11-05',
    dateLabel: 'November 5–6, 2026',
    stamp: 'NOV 05–06',
    title: 'Cooking Together From Afar',
    subtitle: 'Truffle pasta groceries & step-by-step kitchen coaching',
    origin: 'Waltermart Supermarket – E. Rodriguez',
    isNamesake: false,
    stages: [
      {
        label: 'STAGE 01 · NOV 5 DELIVERY',
        text: 'Surprised you with Waltermart groceries while we were in transit so you could cook creamy mushroom truffle pasta whenever you craved it.',
      },
      {
        label: 'STAGE 02 · NOV 6 COOKING',
        text: 'Guided you message-by-message through tossing the pasta in truffle oil, sautéing garlic and mushrooms, simmering the white sauce, and topping with bacon bits.',
      },
    ],
    verifiedContents: [
      'Royal Creamy Mushroom Truffle pasta kit & truffle oil packets',
      'Mushrooms, garlic, butter, and bacon bits',
    ],
    story:
      'Hindi lang basta ready-made food ang pinadala ko noong November 5—gusto kong maranasan mo ring lutuin ito nang magkasama tayo kahit magkalayo. Kinabukasan, step-by-step kitang ginabayan sa kusina hanggang sa ma-plating mo, at pati si Tita napatingin sa box dahil sobrang sarap daw.',
    quotes: [
      {
        speaker: 'Chicaaa',
        time: 'Nov 5 · 6:01 PM',
        text: 'ANG DAMIIII😭😭😭 ASAWAAAA 🥺😭♥️',
      },
      {
        speaker: 'Chicaaa',
        time: 'Nov 6 · 3:25 PM',
        text: 'ASAWAAA KAILAN TO SINASAMA? SA SAUCE PO BA? OW I SEEE OIL PALAAA',
      },
      {
        speaker: 'Chicaaa',
        time: 'Nov 6 · 3:43 PM',
        text: 'CRAVING SATISFIED 😭♥️',
      },
      {
        speaker: 'Chicaaa',
        time: 'Nov 6 · 3:45 PM',
        text: 'ANG SARAAAP DAW TAPOS TINIGNAN YUNG BOX',
      },
    ],
    photos: [
      {
        id: 'ch04-truffle-oil',
        src: mediaUrl('/assets/care-package/ch04-nov06-truffle-oil.jpg'),
        alt: 'Hand holding two black Truffle Oil sachets in front of a Royal Creamy Mushroom Truffle pasta box.',
        caption: 'Nov 6 · Checking when to toss in the truffle oil packets',
        timestampLabel: 'Nov 6, 2026 · 3:25 PM',
      },
      {
        id: 'ch04-pasta-plate',
        src: mediaUrl('/assets/care-package/ch04-nov06-pasta-plate.jpg'),
        alt: 'White plate of creamy truffle mushroom fusilli pasta topped with crispy bacon bits.',
        caption: 'Freshly plated creamy truffle mushroom pasta',
        timestampLabel: 'Nov 6, 2026 · 3:40 PM',
      },
      {
        id: 'ch04-pasta-closeup',
        src: mediaUrl('/assets/care-package/ch04-nov06-pasta-closeup.jpg'),
        alt: 'Close-up of creamy truffle mushroom pasta on a white plate with a fork.',
        caption: 'CRAVING SATISFIED — one pack saved for next time',
        timestampLabel: 'Nov 6, 2026 · 3:44 PM',
      },
    ],
    missingPhotoNote: 'Nov 5 delivery-day photos (4 candidates) and 2 extra Nov 6 angles remain unrecovered.',
  },
  {
    id: 'nov-09-alagang-chicooo',
    number: '05',
    kind: 'rediscovery',
    kindLabel: 'REDISCOVERY · NAMESAKE',
    dateIso: '2026-11-09',
    dateLabel: 'November 9, 2026',
    stamp: 'NOV 09',
    title: 'Alagang Chicooo',
    subtitle: 'The moment our collection got its name',
    origin: 'Not a new delivery — your organizer box of saved care supplies',
    isNamesake: true,
    verifiedContents: [
      'HeatRelief Menstrual Patch',
      'Buscopan Venus',
      'KoolFever Immediate Cooling sheets',
      'Saved balm and comfort essentials from earlier care packages',
    ],
    story:
      'Sumakit ang ulo mo habang nag-eedit, kaya naghalungkat ka ng gamit para hanapin yung cooling patch. Pagbukas mo ng organizer box, nakita mong nandoon pa rin lahat ng naipon mong padala ko mula October—at doon mo tinype ang dalawang salitang nagpangalan sa buong tahanang ito: “ALAGANG CHICOOOO.”',
    quotes: [
      {
        speaker: 'Chicaaa',
        time: '1:32 PM',
        text: 'ALAGANG CHICOOOO HXKSHSHSHA',
      },
      {
        speaker: 'Chicaaa',
        time: '1:35 PM',
        text: 'NAG PAUSE MUNA KO SA EDIT SAKIT ULO KO E HINAHANAP KO YUNG PATCH NA NILALAGAY KO SA ULO KAYA NAPA HALUNGKAT AKO SA MGA GAMIT KO',
      },
      {
        speaker: 'Chicooo',
        time: '1:34 PM',
        text: 'AALAGAAN KITAA PALAGII ASAWAAA KOOO MWUAAAAAAAAAAAA',
      },
    ],
    photos: [
      {
        id: 'ch05-alagang-chicooo',
        src: mediaUrl('/assets/care-package/ch05-nov09-alagang-chicooo.jpg'),
        alt: 'Open fabric storage box filled with HeatRelief menstrual patches, Buscopan Venus, KoolFever cooling sheets, and earlier care essentials.',
        caption: '“ALAGANG CHICOOOO” — every saved box still tucked inside',
        timestampLabel: 'Nov 9, 2026 · 1:32 PM',
      },
    ],
    missingPhotoNote: 'Additional Nov 9 photos (1:32:47 PM, 1:44 PM, 1:46 PM) are still waiting to be recovered.',
  },
  {
    id: 'nov-20-wellness',
    number: '06',
    kind: 'delivery',
    kindLabel: 'WELLNESS DELIVERY',
    dateIso: '2026-11-20',
    dateLabel: 'November 20, 2026',
    stamp: 'NOV 20',
    title: 'A Little Package for Your Well-Being',
    subtitle: 'Sent when you mentioned feeling dizzy on the road',
    origin: 'Pharmacy delivery (Bonamine)',
    isNamesake: false,
    verifiedContents: [
      'Bonamine (sent after you mentioned feeling dizzy)',
      'Carried in your bag the very next morning alongside Pocari Sweat from home',
    ],
    story:
      'Nung umagang pauwi kayo galing sa lakad, nabanggit mong nahihilo ka. Nagpadala agad ako ng Bonamine para kahit nasa biyahe ka o pagod sa pag-aalalay, may dala kang pang-ginhawa. Kinabukasan ng umaga sa e-jeep, bitbit mo pa rin yung mga gamot na pinadala ko.',
    quotes: [
      {
        speaker: 'Chicooo',
        time: '11:58 AM',
        text: 'PASENSYA NA POOO ACTUALLY PARA POO KASI SA HILOOO YUNG BONAMINE SABI MO PO KASI KANINA NAHIHILOO KA 🥺 KAYA NAG PADALA PO AKOO',
      },
      {
        speaker: 'Chicaaa',
        time: '11:58 AM',
        text: 'THANK YOUUUU SO MUUUCH PO',
      },
      {
        speaker: 'Chicaaa',
        time: 'Nov 21 · 7:09 AM',
        text: 'PERO UMINOM PO AKO POCARI SA BAHAY BAGO UMALIS AT DALA KO RIN PO MGA GAMOT NA PADALA MO KAHAPON',
      },
    ],
    photos: [],
    missingPhotoNote: 'A little memory still to be added — Nov 20 wellness delivery photos (11:58:37 AM & 11:58:39 AM) have not been recovered yet.',
  },
  {
    id: 'nov-21-avocado-comfort',
    number: '07',
    kind: 'comfort',
    kindLabel: 'AVOCADO COMFORT',
    dateIso: '2026-11-21',
    dateLabel: 'November 21, 2026',
    stamp: 'NOV 21',
    title: 'Avocado Comfort Package',
    subtitle: '3.8 liters of Big Scoop Avocado & a Grab Love Dispatch note',
    origin: 'Big Scoop Deluxe Ice Cream',
    isNamesake: false,
    verifiedContents: [
      '3.8 liters (1 gallon) of Big Scoop Deluxe Avocado Ice Cream',
      'Fairy’s Rainbow Belgian Waffle Cone',
      '3:33 PM Grab Love Delivery Dispatch Note',
    ],
    story:
      'Pagkatapos ng nakakapagod na umaga mong pagbabantay, nagpadala ako ng isang buong 3.8L tub ng paborito mong Big Scoop Avocado ice cream at Belgian waffle cone—may kasamang 3:33 PM Love Dispatch note mula sa personal Grab Love dispatcher mo.',
    quotes: [
      {
        speaker: 'Chicooo',
        time: '3:33 PM',
        text: 'ITEMS: 3.8 LITERS OF AVOCADO ICE CREAM AT ISANG FAIRY’S RAINBOW BELGIAN WAFFLE CONE!!!',
      },
      {
        speaker: 'Chicooo',
        time: '3:33 PM',
        text: '3:33 SPECIAL DELIVERY CODE: THREE THINGS NA GUSTO KONG MATANGGAP MO ARAW-ARAW — LAMBING, PAG-AALAGA, AT PAGMAMAHAL!!!',
      },
      {
        speaker: 'Chicaaa',
        time: '5:26 PM',
        text: 'BUSOG NA PO AKO SA ICE CREAM',
      },
    ],
    photos: [
      {
        id: 'ch07-big-scoop',
        src: mediaUrl('/assets/care-package/ch07-nov21-big-scoop.jpg'),
        alt: 'Close-up lid of a 3.8L (1 Gallon) Big Scoop Deluxe Avocado Ice Cream tub.',
        caption: 'Big Scoop Deluxe Avocado Ice Cream · 3.8L (1 Gallon)',
        timestampLabel: 'Nov 21, 2026 · 5:23 PM',
      },
      {
        id: 'ch07-dispatch-note',
        src: mediaUrl('/assets/care-package/ch07-nov21-dispatch-note.png'),
        alt: 'Screenshot of Chico’s 3:33 PM Grab Love Delivery WhatsApp message for the 3.8L avocado ice cream.',
        caption: 'Chico’s 3:33 PM Grab Love Delivery dispatch message',
        timestampLabel: 'Nov 21, 2026 · 3:33 PM',
      },
    ],
    missingPhotoNote: 'One additional Nov 21 photo (5:23:15 PM) remains unrecovered.',
  },
  {
    id: 'dec-05-operation-care-package',
    number: '08',
    kind: 'delivery',
    kindLabel: 'OPERATION CARE PACKAGE',
    dateIso: '2026-12-05',
    dateLabel: 'December 5, 2026',
    stamp: 'DEC 05',
    title: 'Operation Care Package',
    subtitle: 'Fruits, apples for Cobe, warm soup, Pocari & KoolFever',
    origin: 'Grocery & Watsons care haul',
    isNamesake: false,
    verifiedContents: [
      'Apples (especially remembered for Cobe!), oranges & bananas',
      'Pocari Sweat 2L',
      'Three packs of Knorr Crab & Corn Soup',
      'KoolFever cooling sheets (Watsons)',
    ],
    story:
      'Nung umagang masama ang pakiramdam mo, tinanong kita kung ano ang kailangan mo at binuo ko ang “Operation Care Package.” Pinagsama ko ang prutas para sa’yo at sa mga bata, mansanas para kay Cobe, tatlong crab-and-corn soup, Pocari Sweat, at KoolFever. Ang pinakamissing na item? Yung mga yakap at halik ko—for personal delivery.',
    quotes: [
      {
        speaker: 'Chicaaa',
        time: '9:56 AM',
        text: 'THANK YOUUUUUUU NATUWA SI ATEEEE KASI ANG DAMI MO RAW PINADALA',
      },
      {
        speaker: 'Chicaaa',
        time: '9:57 AM',
        text: 'SI COBEEE YUNG APPLE DAW 😫 TUWANG TUWA',
      },
      {
        speaker: 'Chicaaa',
        time: '10:21 AM',
        text: 'HINDI LANGBAKO NAPAPASAYA MO PATI MGA BATA 😭😭😭 PATI SI ATEEE',
      },
      {
        speaker: 'Chicooo',
        time: '10:12 AM',
        text: 'YUNG KULANG NA HALIK AT YAKAP, PERSONAL DELIVERY NA LANG PO SA SUSUNOD NATING PAGKIKITAAAA!',
      },
    ],
    photos: [
      {
        id: 'ch08-spread',
        src: mediaUrl('/assets/care-package/ch08-dec05-spread.jpg'),
        alt: 'Care package spread on the floor: Pocari Sweat 2L, bananas, three oranges, six apples, three Knorr Crab and Corn soup packs, and a Watsons bag.',
        caption: 'Operation Care Package — complete morning arrival',
        timestampLabel: 'Dec 5, 2026 · 10:01 AM',
      },
      {
        id: 'ch08-fruit-table',
        src: mediaUrl('/assets/care-package/ch08-dec05-fruit-table.jpg'),
        alt: 'Sliced apples and bananas prepared on the table while the family gathers around.',
        caption: 'Fruit prep at the table with the family',
        timestampLabel: 'Dec 5, 2026 · 9:58 AM',
      },
      {
        id: 'ch08-cobe-apple',
        src: mediaUrl('/assets/care-package/ch08-dec05-cobe-apple.jpg'),
        alt: 'Cobe smiling brightly while holding an apple in both hands.',
        caption: 'Cobe with his apple — hindi nakalimutan ni Tito Chico',
        timestampLabel: 'Dec 5, 2026 · 10:21 AM',
      },
      {
        id: 'ch08-kids-apples',
        src: mediaUrl('/assets/care-package/ch08-dec05-kids-apples.jpg'),
        alt: 'The children enjoying sliced apples around the table.',
        caption: 'Happy mornings shared with the kids',
        timestampLabel: 'Dec 5, 2026 · 10:22 AM',
      },
    ],
    missingPhotoNote: 'Two earlier 9:51 AM photos and two 10:02:07 AM photos remain unrecovered; duplicate 10:01:59 AM frame was deduplicated.',
  },
];

export const NOV_23_INTERLUDE = {
  label: 'QUIET INTERLUDE · NOT A NEW DELIVERY',
  dateLabel: 'November 23, 2026 · 11:51 AM',
  title: 'Still Stocked With Love',
  story:
    'No new delivery happened this morning—instead, you checked your shelf and saw that everything from earlier care packages was still ready whenever you needed comfort.',
  checklist: ['Biogesic on hand', 'Pocari Sweat', 'Chicobara beside you'],
  quotes: [
    { speaker: 'Chicaaa', time: '11:51 AM', text: 'YESSSS ASAWAAA MAY BIOGESIC DITO · MAY POCARI · MAY CHICOBARA PA' },
    { speaker: 'Chicooo', time: '11:53 AM', text: 'BUTII NALANG POO KUMPLETO CARE PACKAGE SHSHHSHS MWUAAAAAAAAAAAA 🥹🥰' },
    { speaker: 'Chicaaa', time: '11:54 AM', text: 'TAPOS KISS AT HUG MO MWUAAAAAAAAAAA' },
  ],
};

export const BONUS_MEMORIES = {
  title: 'Smaller Sweet Memories Along the Way',
  subtitle: 'Because our care story began even before October—with dessert tins and late-night dinners.',
  avocadoria: {
    badge: 'SEPTEMBER 2, 7, 13 & 25 · 4 DELIVERIES',
    title: 'The Avocadoria Tradition',
    body: 'From your first cheesecake tin at Times Plaza to Robinsons Place Manila and SM San Lazaro—our whole story of “avocado na may gatas” already has its own dedicated keepsake.',
    href: '/avocadoria',
    cta: 'Visit Avocadoria Keepsake',
    image: mediaUrl('/assets/avocadoria/first-delivery.jpg'),
    imageAlt: 'Our first Avocadoria cheesecake tin from September 2, 2026.',
  },
  nov20Mcdo: {
    badge: 'NOVEMBER 20 · 9:53 PM',
    title: 'Different Tables, Same Dinner',
    body: 'Later that same November 20 night, we shared the exact same McDonald’s dinner from two different tables—cheeseburger with tomatoes and lettuce, fries, K-Melon, and hot fudge.',
    quote: '“DISTANCE MAY KEEP US AT DIFFERENT TABLES TONIGHT, BUT IT CAN NEVER STOP ME FROM SHARING MY LOVE WITH YOUUUU!!!”',
    quoteMeta: 'Chicooo · 10:10 PM',
    image: mediaUrl('/assets/care-package/bonus-nov20-mcdo.jpg'),
    imageAlt: 'McDonald’s brown delivery bag, fries, cheeseburgers, and melon drink from November 20, 2026.',
  },
};
