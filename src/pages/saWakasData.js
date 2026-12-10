// Public content model for SA WAKAS — The Days We've Been Waiting For
// Release: December 10, 2026 · 11:11 PM

export const SA_WAKAS_META = {
  title: 'SA WAKAS — The Days We’ve Been Waiting For',
  documentTitle: '11:11 PM · SA WAKAS — PARA SA AKING CHICAAAA',
  addressee: 'PARA SA AKING CHICAAAA',
  subtitle: "A letter from the days we're looking forward to.",
  dateStamp: '10 DEC 2026 · 11:11 PM',
  dateFull: '10 December 2026 · 11:11 PM',
  storageKey: 'regalo:sa-wakas:v1',
};

export const ORIGIN_CONTENT = {
  eyebrow: 'THE ORIGIN · 12:07 PM',
  quote:
    'BALANG ARAW YUNG “SA WAKAS” NA HINIHINTAY KO/NATIN MATUTUPAD LAHAT. 🥹 WE CLAIM IT, LORD! IN JESUS NAME, AMEN! ❤️',
  attribution: 'Chica · December 10, 2026 · 12:07 PM',
  sourceStatus: 'conversation-supplied',
  narration: [
    'ASAWA KO, NUNG SINABI MO KANINA YUNG TUNGKOL SA MGA “SA WAKAS” NA HINIHINTAY NATIN, NAISIP KO KUNG ANO KAYA ANG PAKIRAMDAM KAPAG ISA-ISA NA NATIN SILANG NARARANASAN.',
    'HINDI LANG SA MGA MENSAHE, HINDI LANG SA PAG-IIMAGINE, KUNDI SA MGA ORDINARYONG ARAW NG BUHAY NATIN. KAYA MAY MUNTING REGALO AKO SA’YO NGAYONG GABI: MGA LIHAM MULA SA KINABUKASANG IPINAPANALANGIN NATIN.',
  ],
  cta: 'Basahin ang unang liham',
};

export const PROLOGUE_MEMORY = {
  id: 'prologue-yero',
  eyebrow: 'PROLOGUE · ISANG ALAALA',
  title: 'Yero lang ang nakita ko',
  mode: 'memory',
  label: 'Isang alaala mula sa college days',
  sourceNote: 'Totoong alaala — unang pagkikita sa ICCT Cainta',
  sourceStatus: 'conversation-supplied',
  body: [
    'NAALALA MO PA BA YUNG FIRST TIME NATIN NAGKITA SA ICCT CAINTA? NAGHIHINTAY AKO SA KAKLASE NATIN NUNG SINABI MONG TUMINGIN AKO SA LIKOD.',
    'TUMINGIN NAMAN AKO, PERO YERO LANG NAKITA KO! HSHSHSHHSSH! TAPOS ILANG MINUTO LANG, NASA HARAP NA KITA.',
    'NOON, HINDI PA NATIN ALAM KUNG GAANO KARAMING BAGONG ALAALA ANG MABUBUO NATIN. AT NGAYON, ANG DAMI NA NATING PINAPANGARAP NANG MAGKASAMA.',
  ],
  cta: 'Simulan ang walong liham',
};

/**
 * @typedef {Object} FutureLetterItem
 * @property {string} id
 * @property {string} number
 * @property {string} title
 * @property {string} shortTitle
 * @property {'memory' | 'imagined' | 'present'} mode
 * @property {string} sourceNote
 * @property {string} [sourceQuote]
 * @property {string} [sourceAttribution]
 * @property {'export-verified' | 'conversation-supplied' | 'creative'} sourceStatus
 * @property {string[]} body
 * @property {string} visualKey
 * @property {'warm' | 'evening'} [atmosphere]
 * @property {{ prompt: string, reveal: string }} [optionalDetail]
 */

/** @type {FutureLetterItem[]} */
export const FUTURE_LETTERS = [
  {
    id: 'bahay',
    number: '01',
    title: 'SA WAKAS, NASA BAHAY NA TAYO',
    shortTitle: 'Nasa Bahay Na Tayo',
    mode: 'imagined',
    sourceNote: 'Inspired by our conversation about our future home and garden · Dec 10',
    sourceStatus: 'creative',
    visualKey: 'keys-garden',
    body: [
      'ASAWA KO, IMAGINE MO YUNG ARAW NA MAY SARILI NA TAYONG SUSI SA BAHAY NATIN. MAY LUGAR PARA SA MGA HALAMANG MAGKASAMA NATING ITATANIM AT AALAGAAN.',
      'SA WAKAS, KAPAG HINAHANAP KITA, BAKA NASA KABILANG KUWARTO KA LANG O NASA TERRACE, NAGDIDILIG NG MGA HALAMAN NATIN. LALAPIT AKO PARA TUMULONG AT BIBIGYAN KITA NG ISANG MUNTING HALIK.',
      'ANG SIMPLENG “ASAWA KO, NANDITO KA PALA” AY MAY BAGONG KAHULUGAN NA.',
    ],
    optionalDetail: {
      prompt: 'Pindutin ang munting susi',
      reveal: 'Tahanan, hindi lang tirahan.',
    },
  },
  {
    id: 'kape',
    number: '02',
    title: 'SA WAKAS, KAPE PARA SA DALAWA',
    shortTitle: 'Kape Para sa Dalawa',
    mode: 'imagined',
    sourceNote: 'Inspired by our afternoon talk about being future coworkers and deskmates · Dec 10',
    sourceStatus: 'creative',
    visualKey: 'coffee-desks',
    body: [
      'SA WAKAS, HINDI NA LANG SA CHAT KO ITATANONG KUNG NAGKAPE KA NA. PWEDENG ILAPAG KO MISMO YUNG TINIMPLA KO SA TABI NG KEYBOARD MO.',
      'MAY SNACKS KA SA TABLE, MAY CHICOOO NA PWEDE MONG YAYAIN MAG-BREAK, AT KAPAG PAREHO NA TAYONG TAPOS SA TRABAHO, MAY ORAS TAYONG MAGKWENTUHAN TUNGKOL SA BUONG ARAW.',
      'AKO ANG BARISTA MOOOO! HSHSHSHHSSH!',
    ],
    optionalDetail: {
      prompt: 'Pindutin ang platito para sa pangalawang tasa',
      reveal: 'Isang mainit na tasa, laging nakahanda para sa’yo.',
    },
  },
  {
    id: 'kusina',
    number: '03',
    title: 'SA WAKAS, IKAW SA DESSERTS, AKO SA ULAM',
    shortTitle: 'Ikaw sa Desserts, Ako sa Ulam',
    mode: 'imagined',
    sourceNote: 'Inspired by our lunch talk about carbonara, garlic shrimp, and your desserts · Dec 10',
    sourceQuote: 'TUMABA AT TUMANDA. ❤️',
    sourceAttribution: 'Chica · December 10, 2026',
    sourceStatus: 'conversation-supplied',
    visualKey: 'recipe-cards',
    body: [
      'ASAWA KO, SA WAKAS MAY SARILI NA TAYONG KUSINA KUNG SAAN MAGKASAMA TAYONG NAGHAHANDA NG PAGKAIN. AKO SA ULAM, IKAW SA MGA DESSERTS MOOOO!',
      'EXCITED AKONG MATIKMAN YUNG MGA GAGAWIN MO, MULA SA BUKO PANDAN HANGGANG SA CHEESECAKE. TAPOS PAGKATAPOS KUMAIN, MAGKASAMA RIN TAYONG MAGLILIGPIT.',
      'HINDI LANG AKO EXCITED SA PAGKAIN, ASAWA KO. EXCITED AKO SA ARAW-ARAW NA PAG-AALAGA NATIN SA ISA’T ISA.',
    ],
  },
  {
    id: 'duyan',
    number: '04',
    title: 'SA WAKAS, MAY DUYAN NA PARA SA ATIN',
    shortTitle: 'May Duyan Na Para sa Atin',
    mode: 'imagined',
    sourceNote: 'Inspired by our terrace hammock daydream · Dec 10',
    sourceQuote: 'ONE DAY.',
    sourceAttribution: 'Chica · December 10, 2026',
    sourceStatus: 'conversation-supplied',
    visualKey: 'terrace-hammock',
    body: [
      'SA WAKAS, ASAWA KO, PAGKATAPOS NATING KUMAIN, PWEDENG DUMIRETSO TAYO SA DUYAN SA TERRACE NATIN. MAGKATABI TAYO HABANG PINAPANOOD YUNG MGA HALAMANG TINANIM NATIN AT PINAKIKINGGAN YUNG MGA IBON SA PALIGID.',
      'KAHIT WALA TAYONG PINAG-UUSAPANG MALALAKING BAGAY, MASAYA AKONG NAKAKASAMA KA. MAY MGA SANDALI TALAGANG SAPAT NA ANG PAG-UPONG MAGKATABI AT PAG-ENJOY SA TAHIMIK NA HAPON.',
    ],
  },
  {
    id: 'malengke',
    number: '05',
    title: 'SA WAKAS, MAGKASAMA NA SA MALENGKE AT UKAY',
    shortTitle: 'Malengke at Ukay',
    mode: 'imagined',
    sourceNote: 'Inspired by our afternoon plans about Saturday errands together · Dec 10',
    sourceStatus: 'creative',
    visualKey: 'market-ukay',
    body: [
      'IMAGINE MO YUNG SABADO NA SABAY TAYONG NAMAMALENGKE, NAMIMILI NG MGA INGREDIENTS PARA SA LULUTUIN NATIN, TAPOS DADAAN SA UKAY-UKAY PARA MAGHANAP NG MGA BAGAY NA MATUTUWA TAYONG I-UWI.',
      'PWEDE TAYONG PUMILI NG MUNTING SURPRISE PARA SA ISA’T ISA. HINDI KAILANGANG MAMAHALIN YUNG MGA MAIUWI NATIN; ANG SARAP LANG NA MAGKASAMA TAYONG NAGHAHANAP AT NAGDIDISCOVER.',
    ],
  },
  {
    id: 'paresaan',
    number: '06',
    title: 'SA WAKAS, MAGKAPARES SA PARESAAN',
    shortTitle: 'Magkapares sa Paresaan',
    mode: 'imagined',
    atmosphere: 'evening',
    sourceNote: 'Imagined future evening food trip when everything is ready and safe · Dec 10',
    sourceStatus: 'creative',
    visualKey: 'pares-evening',
    body: [
      'SA WAKAS, KAPAG BIGLA TAYONG NAG-CRAVE NG PARES SA GABI, PWEDE NA TAYONG MAGYAYAAN. KAPAG READY NA SI CHOCOOO AT KUMPLETO NA ANG LAHAT NG KAILANGAN PARA SA LIGTAS NA BIYAHE, MAGHAHANAP TAYO NG BAGONG PARESAAN.',
      'MAY MAINIIIIIT NA SABAW, EXTRA GARLIC RICE, AT SARILI NATING FOOD MAP. PAGKATAPOS, TAMBAY MUNA TAYO SA TAHIMIK NA LUGAR, MAGKAHOLDING HANDS AT MAGKWENTUHAN HABANG MALAMIG ANG HANGIN.',
      'MY KAPARES SA BUHAYYYY!',
    ],
  },
  {
    id: 'kaklase',
    number: '07',
    title: 'SA WAKAS, KAKLASE KO NOON, KASAMA KO SA BUHAY',
    shortTitle: 'Kaklase Noon, Kasama sa Buhay',
    mode: 'imagined',
    sourceNote: 'Inspired by our ICCT Cainta memory and reflections on God’s timing · Dec 10',
    sourceStatus: 'creative',
    visualKey: 'notebook-album',
    body: [
      'BALANG ARAW, ASAWA KO, MAGBABALIK-TANAW TAYO SA MGA LARAWAN NATIN NOONG COLLEGE AT MAPAPATAWA ULIT SA KUNG PAANO NAGSIMULA ANG LAHAT.',
      'YUNG JERSEY ANNE NA PINAGHAHANAP AKO SA LIKOD NOON, SIYA RIN PALA YUNG KASAMA KONG MANGARAP NG SARILING TAHANAN AT PAMILYA.',
      'IPINAPASALAMAT KO SA PANGINOON YUNG PAGKAKATAONG MULI KITANG NAKILALA. AT IPINAPANALANGIN KO ANG ARAW NA MASASABI NATIN NANG MAY PASASALAMAT NA NARITO NA TAYO SA PANIBAGONG YUGTO NG BUHAY NATIN.',
    ],
  },
  {
    id: 'tumatanda',
    number: '08',
    title: 'SA WAKAS, TUMATANDA TAYONG MAGKASAMA',
    shortTitle: 'Tumatanda Tayong Magkasama',
    mode: 'imagined',
    sourceNote: 'Inspired by “TUMABA AT TUMANDA” and our quiet hopes for the years ahead · Dec 10',
    sourceStatus: 'creative',
    visualKey: 'worn-cups-album',
    body: [
      'SOMEDAY, KUNG IPAGKAKALOOB NG PANGINOON, MAY MAPUPUTI NA TAYONG BUHOK AT MARAMI NANG KWENTONG PWEDENG BALIKAN. BAKA NAGTITIMPLA PA RIN AKO NG KAPE MO, AT BAKA IKAW PA RIN ANG GUMAGAWA NG DESSERT NATIN.',
      'GUSTO KONG SA BAWAT YUGTO NG BUHAY NATIN, PATULOY TAYONG MATUTO NG PAGIGING MAHINAHON, MATIYAGA, MATAPAT AT MAPAGMAHAL. AT KAPAG BINALIKAN NATIN ANG MGA LIHAM NA ITO, SANA MAPANGITI TAYO SA LAHAT NG MGA ARAW NA IPINANALANGIN AT PINAGHIRAPAN NATIN.',
    ],
  },
];

export const PRESENT_REFLECTION = {
  eyebrow: 'THE FINAL LETTER · SA NGAYON',
  headline: 'Bago ang lahat ng SA WAKAS, may SA NGAYON.',
  mode: 'present',
  paragraphs: [
    'SA NGAYON, MAY PAGKAKATAON AKONG MAKILALA KA PA, MAKINIG SA’YO, AT MAHALIN KA SA MGA SIMPLENG PARAANG KAYA KONG GAWIN ARAW-ARAW. MAY MGA PANGARAP TAYONG PINAGHAHANDAAN, MAY MGA BAGAY PA TAYONG MATUTUTUNAN, AT MAY MGA ARAW NA KAILANGAN NATING MAGING MATIYAGA. HINDI KO GUSTONG MADALIIN ANG KINABUKASAN. GUSTO KONG PAHALAGAHAN ANG MGA ARAW NA MERON TAYO NGAYON, HABANG MAGKASAMA NATING INIHAHANDA ANG MGA SUSUNOD.',
    'SALAMAT, ASAWA KO, SA PAGBABAHAGI NG MGA PANGARAP MO SA AKIN. MAHALAGA SA AKIN ANG MGA MUNTING BAGAY NA NAPAG-UUSAPAN NATIN. AT IPINAPANALANGIN KO NA SA LAHAT NG ARAW NA DARATING, ANG PANGINOON ANG PATULOY NA MAGING GABAY NATIN.',
  ],
  cta: 'Basahin ang panalangin at dedikasyon',
};

export const PRAYER_DEDICATION = {
  eyebrow: 'PANALANGIN AT DEDIKASYON',
  scriptureRef: 'Proverbs 16:9',
  prayer:
    'PANGINOON, SALAMAT PO SA PAGKAKATAONG MAGMAHAL AT MAKILALA ANG ISA’T ISA. GABAYAN NIYO PO KAMI SA MGA DESISYON NAMIN, SA PAG-AALAGA NAMIN SA ISA’T ISA, AT SA MGA PANGARAP NA IPINAGKAKATIWALA NAMIN SA INYO. TURUAN NIYO PO KAMING MAGING MATIYAGA, MATAPAT, MAHINAHON AT MAPAGMAHAL. SA INYO PO NAMIN IPINAGTATIWALA ANG AMING KINABUKASAN. IN JESUS’ NAME, AMEN.',
  salutation: 'Para kay Jersey Anne,',
  dedicationLine:
    'From the Chico who once saw only yero, and now looks forward to sharing the ordinary days of life with you.',
  signOff: 'With love, Keith Wilhelm.',
  timestamp: '11:11 PM · December 10, 2026',
};
