// Data-driven content manifest for /dito-lang-ako/ (December 16, 2026 · 11:11 PM).
// Extensible without altering the original dated promise.
import { mediaUrl } from '../../media.js';

export const DITO_META = {
  documentTitle: '11:11 PM · Dito Lang Ako — May lugar ka palagi sa tabi ko',
  title: 'DITO LANG AKO.',
  subtitle: 'May lugar ka palagi sa tabi ko.',
  editionLabel: '11:11 • DECEMBER 16, 2026',
  ctaLabel: 'HALIKA, ASAWAAAA.',
  skipLabel: 'Diretso sa room',
  themeColor: '#1d221d',
};

// Owner-configurable contact destination. Never invent a phone number.
// When null, UI gracefully guides Chica to copyable conversation starters.
export const WHATSAPP_CONFIG = {
  destinationUrl: null,
};

export const SCENE_MEDIA = {
  door: '/scenes/dito-lang-ako-door.jpg',
  room: '/scenes/dito-lang-ako-room.jpg',
  window: '/scenes/dito-lang-ako-window.jpg',
  chicobaraPhoto: '/assets/sidebyside/chicobara-tulips.jpg',
  chicobaraModel: '/models/tahanan/capybara.glb',
};

export const WELCOME_COPY =
  "HELLOOOOO, ASAWAAAA KOOOO! MAY MUNTI AKONG INIHANDANG LUGAR PARA SA'YOOOO. KUNG MAY GUSTO KANG IKWENTO, KUNG GUSTO MONG MAGPALAMBING, MANALANGIN, O TUMAMBAY LANG MUNA, HALIKA POOO. WALA TAYONG KAILANGANG TAPUSIN DITO. GUSTO KO LANG MAY MUNTI KANG BABALIKAN NA MAGPAPAALALA SA'YO KUNG GAANO KITA KAMAHAL. TABI KA SA CHICOOO MOOOO.";

export const ROOM_OBJECTS = [
  {
    id: 'sofa',
    objectType: 'listening-nook',
    shortLabel: 'Sofa',
    accessibleLabel: 'Makinig ka lang muna sa akin',
    hint: 'Upuan sa tabi ko at private thought pad',
    x: '32%',
    y: '63%',
    sortOrder: 1,
    editionDate: '2026-12-16',
    visible: true,
  },
  {
    id: 'capybara',
    objectType: 'hug-companion',
    shortLabel: 'Chicobara',
    accessibleLabel: 'Pahingi ng yakap',
    hint: 'Yakap mula kay Chicobara at Chico',
    x: '53.5%',
    y: '57%',
    sortOrder: 2,
    editionDate: '2026-12-16',
    visible: true,
  },
  {
    id: 'bible',
    objectType: 'prayer-corner',
    shortLabel: 'Bibliya',
    accessibleLabel: 'Samahan mo akong manalangin',
    hint: 'James 1:19, mga talata at panalangin',
    x: '15.5%',
    y: '72%',
    sortOrder: 3,
    editionDate: '2026-12-16',
    visible: true,
  },
  {
    id: 'letterbox',
    objectType: 'letter-box',
    shortLabel: 'Mga Sulat',
    accessibleLabel: 'May sulat ba para sa akin?',
    hint: 'Labing-isang personal na sulat (11:11)',
    x: '71.5%',
    y: '74%',
    sortOrder: 4,
    editionDate: '2026-12-16',
    visible: true,
  },
  {
    id: 'window',
    objectType: 'quiet-window',
    shortLabel: 'Bintana',
    accessibleLabel: 'Tahimik lang muna tayo',
    hint: 'Tahimik na tanawin sa gabi',
    x: '79.5%',
    y: '40%',
    sortOrder: 5,
    editionDate: '2026-12-16',
    visible: true,
  },
  {
    id: 'frame',
    objectType: 'promise-frame',
    shortLabel: 'Pangako',
    accessibleLabel: 'Basahin ang pangako ni Chico',
    hint: 'Ang buong pangakong naka-frame',
    x: '36%',
    y: '26%',
    sortOrder: 6,
    editionDate: '2026-12-16',
    visible: true,
  },
];

export const LISTENING_NOOK = {
  title: 'Makikinig ako',
  question: 'Anong kailangan mo ngayon, Asawaaaa?',
  choices: [
    { id: 'story', label: 'Gusto kong magkwento', target: 'pad' },
    { id: 'lambing', label: 'Gusto ko ng lambing', target: 'capybara' },
    { id: 'company', label: 'Samahan mo lang ako', target: 'window' },
    { id: 'pray', label: 'Gusto kong manalangin', target: 'bible' },
    { id: 'talk', label: 'Kakausapin ko si Chico', target: 'talk' },
  ],
  openingCopy:
    'KWENTO KA LANG POOOO, ASAWAAAA KOOOO. HINDI MO KAILANGANG AYUSIN MUNA YUNG MGA SASABIHIN MO. KAPAG MAGKAUSAP TAYO, GUSTO KONG BIGYAN KA NG ORAS PARA MARINIG KO YUNG BUONG KWENTO MO, AT MALAMAN KO KUNG ANO TALAGA YUNG KAILANGAN MO.',
  textareaLabel: 'Anong gusto mong ilabas sa isip mo?',
  textareaPlaceholder: 'Pwede kang magsulat dito nang malaya, o iwan lang na blangko...',
  privacyNote:
    "Private draft. Hindi ito awtomatikong sine-send o sine-save. Hindi ito nababasa ni Chico hangga't hindi mo mismo ibinabahagi.",
  doneButtonLabel: 'Tapos na akong magkwento',
  doneCopy:
    'Kung gusto mong ikwento rin ito sa akin mismo, mahal ko, gusto kong bigyan ka ng oras para mapakinggan ka.',
  copyButtonLabel: 'Copy para ma-share ko kay Chico',
  clearButtonLabel: 'Burahin at bumalik',
  backButtonLabel: 'Balik sa room',
  startersHeading: 'Mga pwedeng simulan kapag gusto mo akong i-message',
  startersNote:
    'Pindutin ang Copy kung gusto mong ipadala sa totoong chat natin — walang awtomatikong sini-send dito.',
  starters: [
    'ASAWAAAA, MAY GUSTO LANG AKONG IKWENTO. MAKINIG KA LANG MUNA POOO.',
    'ASAWAAAA, PWEDENG SAMAHAN MO LANG AKO SAGLIT?',
    'MAY RANDOM THOUGHT AKO, CHICOOOO!',
  ],
};

export const HUG_COMPANION = {
  title: 'Pahingi ng yakap',
  companionName: 'Chicobara',
  companionNote: 'Si Chicobara — ang munting capybara plush ni Chica.',
  buttonLabel: 'Yakap muna',
  replayLabel: 'Yakap ulit',
  holdHint: 'Pwede mong i-tap o pindutin nang saglit para sa mas mahigpit na yakap.',
  primaryCopy:
    'HALIKA NGA RITO, ASAWAAAA KOOOO! ISANG MAHIGPIT NA YAKAP MULA SA CHICOOO MOOOO. KUNG KATABI LANG KITA NGAYON, TATABIHAN KITA, HAHAWAKAN KO YUNG KAMAY MO AT HAHALIKAN KITA SA NOO. MWUAAAAAAAAAAAA!',
  alternateCopy: 'LIBRE PO ANG YAKAP. MAY BONUS NA HALIK PA! HSHSHSHHSSH!',
  missYouLabel: 'Kapag namimiss mo si Chico',
  missYouCopy:
    'ASAWAAAA KOOOO! PAHINGI NGA PO NG YAKAP! HSHSHSHHSSH! NAMIMISS DIN KITA. EXCITED AKO SA SUSUNOD NATING PAGKIKITA. FOR NOW, MAY MUNTI KANG HALIK MULA SA CHICOOO MOOOO. MWUAAAAAAAA!',
};

export const PRAYER_CORNER = {
  title: 'Samahan mo akong manalangin',
  subtitle: 'Salita ng Diyos at tahimik na panalangin para sa atin',
  colophon:
    'Scripture quotations marked NASB 2020 taken from the (NASB®) New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995, 2020 by The Lockman Foundation. Used by permission. All rights reserved. lockman.org',
  scriptures: [
    {
      id: 'james-1-19',
      reference: 'James 1:19',
      theme: 'Ang Pundasyon — Mabilis sa Pakikinig',
      labelType: 'Buod / Paraphrase',
      text: 'Pinaaalalahanan tayo ng Santiago 1:19 na maging mabilis sa pakikinig, mabagal sa pagsasalita, at mabagal sa pagkagalit — isang gabay upang unahin ang pang-unawa bago ang reaksyon.',
      note: 'Ito ang talatang naging pundasyon ng pangako ko sa’yo ngayong gabi.',
    },
    {
      id: '1-cor-13-4-7',
      reference: '1 Corinthians 13:4–7',
      theme: 'Pagmamahal na Matiyaga at Mabait',
      labelType: 'Buod / Paraphrase',
      text: 'Inilalarawan ng 1 Corinto 13:4–7 ang pag-ibig bilang matiyaga at mabait; hindi mapagmataas, magaspang, o makasarili, kundi nagpapasan, nagtitiwala, umaasa, at nagtitiis sa lahat ng panahon.',
      note: 'Pagmamahal na pinipili araw-araw sa salita at gawa.',
    },
    {
      id: 'phil-4-6-7',
      reference: 'Philippians 4:6–7',
      theme: 'Kapayapaan sa Panalangin',
      labelType: 'NASB 2020',
      text: '“Do not be anxious about anything, but in everything by prayer and pleading with thanksgiving let your requests be made known to God. And the peace of God, which surpasses all comprehension, will guard your hearts and minds in Christ Jesus.”',
      note: 'Bago mag-alala, sabay nating idulog sa Panginoon ang lahat nang may pasasalamat.',
    },
    {
      id: 'eccl-4-9-10',
      reference: 'Ecclesiastes 4:9–10',
      theme: 'Magkasama sa Bawat Panahon',
      labelType: 'NASB 2020',
      text: '“Two are better than one because they have a good return for their labor; for if either of them falls, the one will lift up his companion. But woe to the one who falls when there is not another to lift him up!”',
      note: 'Hindi mo kailangang buhatin ang kahit ano nang mag-isa.',
    },
    {
      id: 'col-3-12-14',
      reference: 'Colossians 3:12–14',
      theme: 'Malasakit, Pasensya, Pagpapatawad at Pag-ibig',
      labelType: 'Buod (v.12–13) · NASB 2020 (v.14)',
      text: 'Sa talata 12–13 (Buod / Paraphrase), tinatawag tayong isuot ang pusong mahabagin, mabuti, mapagpakumbaba, mahinahon, at mapagpatawad. At sa talata 14 (NASB 2020): “In addition to all these things put on love, which is the perfect bond of unity.”',
      note: 'Pag-ibig ang nagbubuklod sa atin sa bawat pagkakaiba.',
    },
  ],
  prayerHeading: 'Panalangin para kay Jersey Anne',
  prayerText:
    "PANGINOON, SALAMAT PO SA BUHAY NI JERSEY ANNE AT SA MGA SANDALING NAIPAGKAKATIWALA NAMIN SA ISA'T ISA ANG MGA NASA PUSO NAMIN. BIGYAN MO PO KAMI NG KARUNUNGAN, PASENSYA AT KABABAANG-LOOB. TURUAN MO PO KAMING MAKINIG NANG MABUTI, MAGSALITA NANG MAY PAGMAMAHAL AT MAGING MAUNAWAIN SA ISA'T ISA. INGATAN MO PO SIYA SA MGA GAWAIN NIYA AT BIGYAN MO SIYA NG KALAKASAN AT KAPAYAPAAN. GABAYAN MO PO KAMI SA MGA DESISYON AT PANGARAP NAMIN AYON SA IYONG KALOOBAN. IN JESUS' NAME, AMEN.",
};

export const ELEVEN_LETTERS = [
  {
    id: 'letter-01',
    number: '01',
    title: 'Kwento ka lang',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 1,
    body: 'ASAWAAAA KOOOO, GUSTO KONG MARINIG YUNG BUONG KWENTO MO, KAHIT MAGULO PA YUNG PAGKAKASUNOD-SUNOD. KATULAD KANINA, MAY MGA PAGKAKATAON NA MAKINIG LANG MUNA ANG KAILANGAN KONG GAWIN. GUSTO KONG BIGYAN KA NG ORAS PARA MASABI MO YUNG MGA NASA PUSO MO.',
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-02',
    number: '02',
    title: 'Kahit random lang',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 2,
    body: 'ALAM MO BA POOOO, NATUTUWA AKO SA MGA BIGLAAN MONG NAIISIP HABANG MAGKAUSAP TAYO. KAHIT PAGKAIN, KUNG ANONG GUSTO MONG SUBUKAN, O ISANG MUNTING KWENTO MULA SA ARAW MO. GUSTO KO PA RING MARINIG YAN KAHIT ILANG TAON NA TAYONG MAGKASAMA.',
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-03',
    number: '03',
    title: 'Pahinga muna',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 3,
    body: 'KUNG KAILANGAN MO MUNANG MAGPAHINGA, ASAWAAAA KOOOO, PAHINGA KA LANG POOO. HINDI KAILANGANG MAY MESSAGE O GAWAIN KANG TAPUSIN DITO. MAY MUNTI KANG LUGAR NA BABALIKAN KUNG KAILAN MO GUSTO.',
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-04',
    number: '04',
    title: 'Your way of caring',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 4,
    body: 'KANINANG UMAGA, RAMDAM KO YUNG PAG-AALALA MO SA AKIN. YUNG PAGPAPAALALA NA KUMAIN, UMINOM NG TUBIG AT MAGPAHINGA, MGA SIMPLENG BAGAY PERO ANG SWEET SA PUSO KOOOO. SALAMAT POOO SA PAG-AALAGA SA CHICOOO MOOOO. GUSTO KO RING ALAGAAN KA NANG GANUN.',
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-05',
    number: '05',
    title: 'Our little kitchen',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 5,
    body: "NAKAKATUWA PA RIN ISIPIN YUNG MUSUBI NA GINAWA MO PARA SAAKIN AT YUNG MUSUBI NA NATUTUNAN KONG GAWIN DAHIL SA RECIPE MO. ANG SAYA KO NA MAY MGA BAGAY TAYONG NATUTUTUNAN MULA SA ISA'T ISAAAA. MARAMI PA TAYONG PAGKAIN NA PAG-EEXPERIMENTUHAN SA FUTURE KITCHEN NATIN!",
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-06',
    number: '06',
    title: 'No perfect words required',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 6,
    body: "MAHAL KOOOO, HINDI KO INAAASAHANG LAGING MADALI IPALIWANAG YUNG MGA NARARAMDAMAN NATIN. GUSTO KONG MATUTO TAYONG MAGTANONG KAPAG MAY HINDI MALINAW, MAKINIG KAPAG MAY GUSTONG SABIHIN ANG ISA, AT BIGYAN NG ORAS ANG ISA'T ISA KAPAG KAILANGAN.",
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-07',
    number: '07',
    title: 'A love that learns',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 7,
    body: 'SABI NI APOSTLE PAUL, ANG PAGMAMAHAL AY MATIYAGA AT MABAIT. GUSTO KONG PATULOY NATING MATUTUNAN YUNG URI NG PAGMAMAHAL NA ITINUTURO NG PANGINOON, SA MGA SALITA NATIN AT SA MGA GINAGAWA NATIN. MAGKASAMA TAYONG MAG-GROW, ASAWAAAA KOOOO.',
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-08',
    number: '08',
    title: 'A quiet afternoon',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 8,
    body: 'IMAGINE MO POOO, MAGKATABI TAYO SA SOFA, HAWAK KO YUNG KAMAY MO, AT WALANG KAILANGANG PAG-USAPAN MUNA. MAY MGA SANDALI RIN PALANG ANG SARAP LANG MAKASAMA YUNG TAONG MAHAL MO. TAPOS HALIKAN KO YANG NOO MOOOO. MWUAAAAA!',
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-09',
    number: '09',
    title: 'Our prayers',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 9,
    body: 'GUSTO KONG DALHIN NATIN SA PANALANGIN YUNG MGA BAGAY NA IKINATUTUWA NATIN, MGA PLANO NATIN AT MGA BAGAY NA PINAG-AALALA NATIN. HINDI LANG KAPAG MAY MABIGAT NA PINAGDADAANAN, KUNDI PATI SA MGA ORDINARYONG ARAW NA PUNO NG MUNTING BIYAYA.',
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-10',
    number: '10',
    title: 'A place beside me',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 10,
    body: "BALANG ARAW, BY GOD'S GRACE, HINDI NA LANG SCREEN YUNG NASA PAGITAN NATIN HABANG NAGKEKWENTUHAN TAYO. MAY PWESTO KA SA TABI KO SA SARILI NATING TAHANAN. AT KUNG GUSTO MO LANG TUMAMBAY, MAGTATANGGAP DIN PO ANG CHICOOO NG BIGLAANG YAKAP! HSHSHSHHSSH!",
    signature: 'With love, your ChicOOOO',
  },
  {
    id: 'letter-11',
    number: '11',
    title: 'Dito lang ako',
    editionDate: '2026-12-16',
    visible: true,
    sortOrder: 11,
    body: "ANG GUSTO KONG IPANGAKO SA'YO AY HINDI YUNG LAGI KONG ALAM ANG TAMANG SASABIHIN. ANG GUSTO KONG PATULOY GAWIN AY BIGYAN NG HALAGA YUNG MGA SINASABI MO, MAGTANONG KAPAG MAY HINDI AKO NAIINTINDIHAN, AT MAKINIG NANG MAY PAGMAMAHAL. MAHAL NA MAHAL KITAAAA, ASAWAAAA KOOOO.",
    signature: 'With love, your ChicOOOO',
  },
];

export const QUIET_WINDOW = {
  heading: 'Dito lang muna tayo.',
  subheading: 'Walang kailangang sabihin.',
  companionNote:
    'DITO LANG MUNA TAYO, ASAWAAAA KOOOO. KUNG WALA KA MUNANG GUSTONG SABIHIN, OKAY LANG POOO. PAHINGA KA MUNA. MAHAL NA MAHAL KITAAAA.',
};

export const FRAMED_PROMISE = {
  heading: 'DITO LANG AKO — A PROMISE FROM CHICOOO',
  editionLabel: '11:11 • DECEMBER 16, 2026',
  salutation: 'ASAWAAAA KOOOO,',
  paragraphs: [
    'KANINA HABANG NAGKEKWENTO KA SAAKIN NG MGA FRUSTRATIONS MO, NAPAG-ISIP ISIP KO KUNG GAANO KAHALAGA YUNG PAGKAKAROON NATIN NG TAONG PWEDENG PAGKWENTUHAN NG MGA BAGAY NA NASA ISIP AT PUSO NATIN.',
    'GUSTO KO POOONG MAGING GANUN TAYO SA ISA\'T ISA. GUSTO KONG MARINIG YUNG MGA RANDOM THOUGHTS MO, YUNG MGA BAGAY NA IKINATUTUWA MO, MGA PLANO MO, MGA FRUSTRATIONS MO, PATI YUNG MGA MUNTING KWENTO NA BIGLA MO LANG NAALALA HABANG MAGKAUSAP TAYO.',
    'HINDI KO MAN PALAGING ALAM ANG TAMANG SASABIHIN, GUSTO KONG PATULOY NA MATUTONG MAKINIG SA\'YO. GUSTO KONG MATUTONG MALAMAN KUNG KAILANGAN MO BA NG ADVICE O KAILANGAN MO LANG MUNA NG MAKIKINIG AT MAKAKASAMA.',
    'SABI NGA SA JAMES 1:19, MATUTO TAYONG MAGING MABILIS SA PAKIKINIG, MABAGAL SA PAGSASALITA AT SA PAGKAGALIT. GUSTO KONG MAISABUHAY NATIN YAN, ASAWAAAA KOOOO. NA SA PAGMAMAHAL NATIN SA ISA\'T ISA, PATULOY TAYONG MATUTUTONG MAKINIG, UMUNAWA, AT MAGING GENTLE SA ISA\'T ISA.',
    'BALANG ARAW, BY GOD\'S GRACE, HINDI NA ITONG WEBSITE ANG MUNTING LUGAR NA BABALIKAN MO. NASA TABI NA KITA MISMO, HAHAWAKAN KO YUNG KAMAY MO, TATABIHAN KITA HABANG NAGKEKWENTO KA, AT YAYAKAPIN KITA.',
    'AT KAPAG TINANONG MO KUNG NAKIKINIG BA AKO, HAHALIKAN KITA SA NOO AT SASABIHIN KO, “OO NAMAN POOO, ASAWAAAA. DITO LANG AKO.”',
  ],
  signOff: 'WITH ALL MY LOVE,',
  signature: 'YOUR CHICOOOO. ❤️',
  endLine: 'May lugar ka palagi sa tabi ko.',
  shortVersion:
    "ASAWAAAA, HINDI KO MAN LAGING ALAM ANG TAMANG SASABIHIN, GUSTO KONG PATULOY MATUTONG MAKINIG SA'YO. MAHALAGA SA AKIN YUNG MGA KWENTO MO, DAHIL MAHALAGA KA SA AKIN. I LOVEEEE YOUUUU.",
  fallbackGreeting: 'ASAWAAAA, NANDITO LANG AKO. PWEDENG MAKINIG KA MUNA PO SA AKIN O MAGKWENTO TAYO?',
};

// Authentic owner voice recordings hosted in Firebase Storage via media-catalog.json.
const makeVoice = ({ id, number, title, label, badge = null, filename, approxLength, paragraphs }) => ({
  id,
  number,
  title,
  label,
  badge,
  filename,
  approxLength,
  audioSrc: mediaUrl(`/assets/dito-lang-ako/${filename}`),
  paragraphs,
  transcript: paragraphs.join('\n\n'),
});

export const VOICE_RECORDINGS = {
  welcome: makeVoice({
    id: 'welcome-chica',
    number: '01',
    title: 'Welcome, Asawaaaa',
    label: '01 — Welcome, Asawaaaa',
    filename: 'welcome.mp3',
    approxLength: '20–30 s',
    paragraphs: [
      'HELLOOOOO, ASAWAAAA KOOOO!',
      "MAY MUNTI AKONG GINAWANG LUGAR PARA SA'YO. KUNG SAAN PWEDENG-PWEDE KANG MAGKWENTO, MAGPAHINGA, MAGPALAMBING, O MANAHIMIK LANG MUNA.",
      'PARANG MUNTING TAHANAN LANG NATING DALAWA HABANG HINDI PA TAYO MAGKASAMA.',
      'HALIKA POOOO, TABI KA SA CHICOOO MOOOO! I LOVE YOU SO MUCH, ASAWA KO!',
    ],
  }),
  listening: makeVoice({
    id: 'kwento-ka-lang',
    number: '02',
    title: 'Kwento ka lang',
    label: '02 — Kwento ka lang',
    filename: 'listen.mp3',
    approxLength: '30–45 s',
    paragraphs: [
      'ASAWAAAA KOOOO, ANONG GUSTO MONG IKWENTO SA CHICOOO MO?',
      "ALAM MO, KAGAYA KANINA NUNG SHINARE MO SAAKIN YUNG MGA FRUSTRATIONS MO, GUSTO KO TALAGANG MARAMDAMAN MO NA MAY NAKIKINIG SA'YO.",
      'HINDI NAMAN PALAGING KAILANGAN MAY MAIBIGAY AKONG SOLUTION. MINSAN, ANG KAILANGAN MO LANG PALA AY MAY MAPAGKWEKWENTUHAN KA NG MGA NASA ISIP AT PUSO MO.',
      "AT GUSTO KONG MAGING GANUN AKO PARA SA'YO, ASAWA KO. MAHALAGA SAAKIN YUNG MGA SINASABI MO, DAHIL MAHALAGA KA SAAKIN.",
      'KWENTO KA LANG POOOO, MAHAL KO.',
    ],
  }),
  hug: makeVoice({
    id: 'yakap-muna',
    number: '03',
    title: 'A little virtual hug',
    label: '03 — A little virtual hug',
    filename: 'hug.mp3',
    approxLength: '20 s',
    paragraphs: [
      'HALIKA NGA RITO, ASAWAAAA KOOOO!',
      'YAKAPIN NGA MUNA NANG MAHIGPIT YUNG MAGANDANG ASAWA KOOOO!',
      'ISANG HALIK SA NOO, SA MAGKABILANG PISNGI, SA ILONG, AT SYEMPRE SA LABIIII! HSHSHSHHSSH!',
      'KUNG NANDYAN LANG AKO, YAKAP-YAKAP NA KITAAAA!',
      'I LOVEEEE YOUUUU SOOOO MUCHHHH, MAHAL KOOOO! MWUAAAAAAAA!',
    ],
  }),
  quiet: makeVoice({
    id: 'quiet-companion',
    number: '04',
    title: 'When everything feels overwhelming',
    label: '04 — When everything feels overwhelming',
    filename: 'overwhelmed.mp3',
    approxLength: '40–45 s',
    paragraphs: [
      "ASAWA KO, KUNG MARAMI MAN YUNG MGA INIISIP MO NGAYON, GUSTO KO LANG IPALALA SA'YO NA HINDI MO KAILANGANG HARAPIN LAHAT YAN NANG SABAY-SABAY.",
      'ISA-ISA LANG NATIN, MAHAL KO.',
      'KUNG MAY GUSTO KANG IKWENTO, MAKIKINIG AKO. KUNG MAY MAITUTULONG AKO, GUSTO KONG MATULUNGAN KITA. AT KUNG GUSTO MO NAMANG MAGPAHINGA MUNA, SASAMAHAN KITA.',
      'PATULOY DIN NATING ILAPIT SA PANGINOON YUNG MGA BAGAY NA HINDI NATIN KAYANG KONTROLIN.',
      'MAHAL NA MAHAL KITA, ASAWA KO. GUSTO KONG MAGING MAGKATUWANG TAYO SA MGA BAGAY NA KINAKAHARAP NATIN SA BUHAY.',
    ],
  }),
  missYou: makeVoice({
    id: 'miss-na-kita',
    number: '05',
    title: 'When you miss Chico',
    label: '05 — When you miss Chico',
    filename: 'miss-me.mp3',
    approxLength: '30 s',
    paragraphs: [
      'NAMIMISS NA NAMAN BA NG MAGANDANG CHICAAAA KO YUNG CHICOOO NIYAAAA? HSHSHSHHSSH!',
      'NAMIMISS DIN POOO KITAAAA!',
      'EXCITED NA AKO SA PANAHON NA HINDI NA NATIN KAILANGANG MAGHINTAY NG SUSUNOD NATING PAGKIKITA PARA LANG MAGYAKAPAN.',
      "YUNG LALAPIT LANG AKO SA'YO, YAYAKAPIN KITA MULA SA LIKOD, TAPOS SASABIHIN KO, ASAWAAAA, PAHINGI PO NG HALIK!",
      'FOR NOW, ETO MUNA ANG BOSES NG CHICOOO MOOOO!',
      'I LOVE YOU, I MISS YOU, AND I CANNOT WAIT TO SEE YOU AGAIN, MAHAL KO!',
    ],
  }),
  prayer: makeVoice({
    id: 'prayer-for-chica',
    number: '06',
    title: 'A personal prayer',
    label: '06 — A personal prayer',
    filename: 'prayer.mp3',
    approxLength: '60 s',
    paragraphs: [
      'ASAWA KO, SAMAHAN MO AKONG MANALANGIN.',
      'HEAVENLY FATHER, MARAMING SALAMAT PO SA PANIBAGONG ARAW NA IPINAGKALOOB NINYO SA AMIN. MARAMING SALAMAT DIN PO SA BUHAY NI JERSEY ANNE AT SA PAGKAKATAONG MAGKASAMA KAMING MATUTO AT LUMAGO SA PAGMAMAHAL.',
      'PANGINOON, KAYO PO ANG NAKAKAALAM NG MGA BAGAY NA NASA KANYANG ISIP AT PUSO. DALANGIN KO PO NA BIGYAN NINYO SIYA NG KALAKASAN, KARUNUNGAN, KAPAYAPAAN, AT KALUSUGAN.',
      "TURUAN NINYO RIN PO KAMING MAGMAHALAN AYON SA INYONG SALITA. BIGYAN NINYO PO KAMI NG PASENSYA PARA MAKINIG, KARUNUNGAN PARA UMUNAWA, AT KABABAANG-LOOB PARA PATULOY NA MATUTO SA ISA'T ISA.",
      'PATULOY NINYO PO KAMING GABAYAN SA MGA DESISYON, RESPONSIBILIDAD, AT MGA PANGARAP NAMIN. NA SA LAHAT NG ITO, ANG INYONG KALOOBAN ANG MANGIBABAW.',
      "IN JESUS' NAME, AMEN.",
      'I LOVE YOU SO MUCH, ASAWA KO.',
    ],
  }),
  promise: makeVoice({
    id: 'promise-to-listen',
    number: '07',
    title: 'My promise to listen',
    label: '07 — My promise to listen',
    badge: 'Main emotional centerpiece',
    filename: 'promise.mp3',
    approxLength: '60–90 s',
    paragraphs: [
      'ASAWAAAA KO,',
      "YUNG ISA SA MGA GUSTO KONG MAIPARAMDAM SA'YO SA GINAWA KONG SPECIAL NA ITO AY KUNG GAANO KAHALAGA SAAKIN YUNG PAGKAKAROON NATIN NG TAONG MAKIKINIG SA ATIN.",
      'GUSTO KONG MARINIG YUNG MGA RANDOM THOUGHTS MO, YUNG MGA BAGAY NA IKINATUTUWA MO, YUNG MGA EXCITED KANG IKWENTO SAAKIN, PATI YUNG MGA FRUSTRATIONS AT MGA BAGAY NA NAGPAPABIGAT SA PUSO MO.',
      'GUSTO KO NA KAPAG SINABI MO SAAKIN NA, ASAWAAAA, MAY IKUKWENTO AKO, ALAM MONG INTERESADO AKONG MARINIG KUNG ANO YUN.',
      "HINDI KO MAN PALAGING MALAMAN KUNG ANO ANG TAMANG SASABIHIN, IPINAPANGAKO KO NA PATULOY AKONG MAGSISIKAP NA MAKINIG AT UMUNAWA SA'YO.",
      'SABI NGA SA JAMES 1:19, EVERYONE MUST BE QUICK TO HEAR, SLOW TO SPEAK, AND SLOW TO ANGER.',
      "ANG GANDA PONG MAISABUHAY NATIN YAN SA RELATIONSHIP NATIN, ASAWA KO. NA PAREHO TAYONG MAY KALAYAANG MAGKWENTO, MAY PASENSYANG MAKINIG, AT MAY PAGMAMAHAL NA UMUNAWA SA ISA'T ISA.",
      "AT BALANG ARAW, BY GOD'S GRACE, HINDI NA ITONG WEBSITE ANG BABALIKAN MO KAPAG GUSTO MO NG MAKAKASAMA.",
      'NASA TABI NA KITA MISMO. HAHAWAKAN KO YUNG KAMAY MO, TATABIHAN KITA HABANG NAGKEKWENTO KA, AT YAYAKAPIN KITA.',
      'MAHALAGA SAAKIN ANG MGA KWENTO MO, ASAWA KO, DAHIL MAHALAGA KA SAAKIN.',
      'I LOVE YOU SO MUCH, JERSEY ANNE.',
      'DITO LANG AKO, MAHAL KO.',
    ],
  }),
};
