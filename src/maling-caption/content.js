import { mediaUrl } from '../media.js';

export const MALING_CAPTION_META = {
  documentTitle: '11:11 PM · MALING CAPTION, TAMANG TAO',
  themeColor: '#FFF7EB',
  editionLabel: '11:11 PM · DEC 18, 2026',
};

export const MALING_CAPTION_ASSETS = {
  appleSelfie: {
    src: mediaUrl('/assets/maling-caption/apple-selfie.jpg'),
    alt: 'Selfie ni Chico na may hawak na pulang mansanas',
    width: 675,
    height: 1200,
  },
  bananas: {
    src: mediaUrl('/assets/maling-caption/bananas.jpg'),
    alt: 'Litrato ng mga dilaw na saging sa mesa',
    width: 675,
    height: 1200,
  },
  fruitChatSend: {
    src: mediaUrl('/assets/maling-caption/fruit-chat-send.jpg'),
    alt: 'Screenshot ng 6:13 PM chat kung saan baliktad ang caption ng mansanas at saging',
    width: 725,
    height: 756,
  },
  fruitChatReply: {
    src: mediaUrl('/assets/maling-caption/fruit-chat-reply.jpg'),
    alt: 'Screenshot ng 6:14 PM sagot ni Chica: Pano naging mansanas yan asawaaa?',
    width: 384,
    height: 161,
  },
  chicaPortrait: {
    src: mediaUrl('/assets/maling-caption/chica-portrait.jpg'),
    alt: 'Litrato ni Jersey Anne na nakangiti suot ang asul na cardigan at ang kanyang kwintas',
    width: 901,
    height: 1200,
  },
  acousticCover: {
    src: mediaUrl('/assets/maling-caption/the-woman-i-love.mp3'),
    title: 'The Woman I Love',
    originalArtist: 'Jason Mraz',
    coverArtist: 'Chico',
  },
};

export const INTRO_COPY = {
  kicker: '11:11 PM · PARA KAY JERSEY ANNE',
  heading: 'MALING CAPTION, TAMANG TAO.',
  lines: [
    'MAY MALI POOO SA MGA PICTURE KANINA, ASAWAAAA.',
    'PAKITULUNGAN NGA PO YUNG CHICOOO MO. HSHSHSHHSSH!',
  ],
  button: 'AYUSIN NATIN',
};

export const PUZZLE_ITEMS = [
  {
    id: 'apple',
    number: 'PICTURE 01',
    assetKey: 'appleSelfie',
    sentTime: '6:13 PM',
    sentCaption: 'SAGING SHHSHSHHSHDHSHHS',
    wrongCaption: 'SAGING',
    correctChoice: 'MANSANAS',
    correctResponse: 'AYYYY, MANSANAS PALA!',
    nudge: 'HEHEHE SAGING PA RIN?! TINGNAN MO PO ULIT YUNG HAWAK NI CHICOOO! HSHSHSHHSSH!',
  },
  {
    id: 'banana',
    number: 'PICTURE 02',
    assetKey: 'bananas',
    sentTime: '6:13 PM',
    sentCaption: 'ITO MANSANAS SHSHHSSHSHHSHS',
    wrongCaption: 'MANSANAS',
    correctChoice: 'SAGING',
    correctResponse: 'SA WAKAS, TAMA NA ANG SAGING! HSHSHSHHSSH!',
    nudge: 'HALA, MANSANAS DAW?! KULAY DILAW NA PO YAN, ASAWAAAA! HSHSHSHHSSH!',
  },
];

export const PUZZLE_RESOLUTION = {
  chicaQuote: 'Pano naging mansanas yan asawaaa?',
  chicaAttribution: 'CHICAAAA · 6:14 PM',
  chicoReply: 'BALIKTAD POOO PALA YUNG PICTUR SHHSHSHSHSHSHS',
  chicoAttribution: 'CHICOOO',
  transition:
    'OKAY POOOO, MAY ISA PA AKONG PICTURE. PERO FEELING KO TAMA NA YUNG CAPTION NITO.',
  nextButton: 'TINGNAN NATIN',
};

export const PORTRAIT_SCENE = {
  kicker: 'PICTURE 03 · SIGURADONG-SIGURADO',
  heading: 'THE ONE CAPTION THAT IS ALREADY RIGHT.',
  initialCaption: 'CRUSH KO.',
  flippedCaption: 'ASAWAAAA KO RIN PALA.',
  actions: {
    confirm: 'TAMA ANG CAPTION',
    doubleCheck: 'SIGURADUHIN MUNA',
  },
  doubleCheckNote: 'DINOBLE-CHECK KO NA POOO — 1000% TAMA TALAGA!',
  confirmationParagraphs: [
    'AY, SURE NA SURE PO AKO RITO, ASAWAAAA KOOOO! HSHSHSHHSSH!',
    'IKAW NA NGA YUNG ASAWA KO, IKAW PA RIN YUNG CRUSH NA CRUSH KO. ANG CUTE MO LALO NA KAPAG NAKIKITA KONG KINIKILIG KA RIN SA AKINNNN.',
    "KANINA HABANG MAGKA-CALL TAYO, PARANG NAPAKAIMPOSSIBLE NA HINDI AKO MAPANGITI SA'YO. ANG SAYA KO LANG TALAGA NA GANUN PA RIN TAYO KAPAG MAGKAUSAP, MAHAL KO.",
  ],
  nextButton: 'MAY GUSTO PA AKONG SABIHIN',
};

export const MEMORIES_SCENE = {
  kicker: 'MGA NGITING GUSTO KONG ITABI',
  heading: 'MGA MUNTING SANDALI NGAYONG ARAW',
  cards: [
    {
      id: 'fruits',
      stamp: '6:13 PM',
      title: 'Yung Baliktad na Prutas',
      hasImage: true,
      note: 'Isang mansanas at isang piling ng saging na binaliktad ang caption — pero sapat na para patawanin tayo.',
    },
    {
      id: 'call',
      stamp: 'NGAYONG ARAW',
      title: 'Yung Call Natin Kanina',
      hasImage: false,
      note: 'Magkausap lang sa screen at parehong nakangiti — kahit magkalayo, ang gaan at ang sarap pa ring kiligin kasama ka.',
    },
    {
      id: 'cover',
      stamp: 'ACOUSTIC COVER',
      title: 'The Woman I Love',
      hasImage: false,
      isAudioCard: true,
      note: 'Acoustic cover na sinend ng Chicooo mo kanina — pwede mong pakinggan habang binabasa ang sulat sa ibaba.',
    },
  ],
  reflectionParagraphs: [
    "ALAM MO POOO, ASAWAAAA, NAKAKATUWA LANG ISIPIN NA MAY SARILI TAYONG PARAAN NG PAGPAPATAWA SA ISA'T ISA. KAHIT YUNG ISANG MANSANAS AT SAGING, NAGIGING DAHILAN NG KUKULITAN NATINNNN.",
    'ANG HALAGA SA AKIN NUNG NGITI MO KANINA. HINDI DAHIL KAILANGAN MONG MAGING OKAY PALAGI, KUNDI DAHIL MAHALAGANG MAHALAGA SA AKIN YUNG MGA SANDALING NAKIKITA KITANG NAG-EENJOY.',
    'GUSTO PA KITANG MAKILALA, MAPAKILIG, AT MAKASAMANG TUMUKLAS NG MARAMI PANG BAGONG BAGAY. GUSTO KO YUNG KAHIT MATAGAL NA TAYO, MAY MGA BAGAY PA RIN TAYONG PINAGTATAWANAN NA TAYO LANG ANG NAKAKAINTINDI.',
  ],
  nextButton: 'BUKSAN ANG 11:11 LETTER',
};

export const LETTER_SCENE = {
  kicker: '11:11 PM · DECEMBER 18, 2026',
  heading: 'ANG 11:11 LETTER PARA SA’YO',
  salutation: 'MY DEAREST JERSEY ANNE,',
  paragraphs: [
    'SA 11:11 NATIN NGAYONG GABI, GUSTO KO LANG SABIHIN KUNG GAANO AKO KASAYA NA IKAW YUNG TAONG NAKAKASAMA KONG TUMAWA, MAGKWENTO, MANGULIT, AT KILIGIN SA MGA PINAKASIMPLENG BAGAY.',
    'HINDI KO KAILANGAN NG PERFECT NA ARAW O PERFECT NA MOMENT PARA MAHALIN KITA. SA MGA ARAW NA PUNO NG TAWANAN, AT SA MGA ARAW NA KAILANGAN LANG NATIN NG PAHINGA, IKAW PA RIN YUNG JERSEY ANNE NA MAHAL NA MAHAL KO.',
    "DALANGIN KO SA PANGINOON NA PATULOY NIYA TAYONG GABAYAN SA PAGMAMAHAL, PAG-UNAWA AT PAG-AALAGA SA ISA'T ISA. AT SANA MARAMI PA TAYONG MAGING DAHILAN PARA MAPANGITI NATIN ANG ISA'T ISA SA MGA SUSUNOD NA ARAW.",
  ],
  closingLines: [
    'HAPPY 11:11, ANG AKING CRUSH NA CRUSH NA ASAWAAAA KOOOO!',
    'I LOVEEEEEE YOUUUUUUU SOOOOO MUCHHHHH!',
    'MWUAAAAAAAAAAAAAAAA! ❤️',
  ],
  signature: '— CHICOOO MO',
  postscriptText:
    'P.S. ASAWAAAA... MAY ISA PA PALANG CAPTION NA KAILANGAN NATING I-UPDATE. HSHSHSHHSSH!',
  postscriptButton: 'ANO NA NAMAN YAN, CHICOOO?',
};

export const CHOCO_FINALE = {
  kicker: 'CHICOOO & CHOCOOO UPDATE',
  beforeCaption: 'WAITING FOR REGISTRATION',
  tapHint: 'I-tap si CHOCOOO para i-update ang caption',
  afterStamp: 'REGISTERED!',
  revealLines: [
    'ASAWAAAA KOOOO!!!',
    'MAY GOOD NEWS POOOO ANG CHICOOO AT CHOCOOO MOOOO!',
    'REGISTERED NA SI CHOCOOOOO!!!',
    'HSHSHSHHSHSHSHS!',
  ],
  milestoneCard: {
    title: 'CHOCOOO',
    subtitle: 'Honda ADV 160 RS · Quartz Brown Metallic',
    rows: [
      { label: 'Status', value: 'ACTIVE — REGISTERED' },
      { label: 'Official Plate', value: 'ASSIGNED' },
      { label: 'Milestone', value: 'December 18, 2026' },
    ],
    note: 'One little step closer sa hatid-sundo ng ASAWAAAA KOOOO. ❤️',
  },
  finaleParagraphs: [
    'AFTER NUNG ILANG LINGGO NATING PAGHIHINTAY, PAG-FOFOLLOW UP KO, AT PAG-AARAL KONG MAG-MOTOR, MAY ISA NA NAMAN TAYONG BAGAY NA PWEDENG IPAGPASALAMAT SA PANGINOON, ASAWAAAA.',
    "ISA NA NAMANG STEP CLOSER SA PANAHONG AKO NA YUNG SUSUNDO AT MAGHAHATID SA'YO. EXCITED AKO SA ARAW NA KASAMA NATIN SI CHOCOOO, PERO SISIGURADUHIN KO MUNA NA KUMPLETO YUNG KAILANGAN KO, HANDA AKO, AT SAFE TAYONG DALAWA.",
    'GUSTO KO NUNG SOMEDAY, SASABIHIN KO SA\'YO NA “ANDITO NA POOO AKO, ASAWAAAA KOOOO!” TAPOS MAKIKITA NA KITA IN PERSON, YAYAKAPIN KITA, AT HINDI NA LANG SA SCREEN KITA MAPAPAKILIGGGG!',
    'NO RUSH POOOO, MAHAL KO. KAPAG HANDA NA TAYO, MARAMI PA TAYONG MAPUPUNTAHAN NANG MAGKASAMA.',
    'HAPPY 11:11, MY CHICAAAA. ONE LITTLE STEP CLOSER. ❤️',
  ],
  finalCaption: 'MALING CAPTION KANINA. TAMANG TAO PALAGI.',
  replayLabel: 'ULITIN MULA SIMULA',
};
