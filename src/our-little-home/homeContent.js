import { mediaUrl } from '../media.js';

export const HOME_META = Object.freeze({
  title: 'A Little Home for Us',
  description: 'A little dream, one ordinary day at a time.',
  themeColor: '#F5EFE4',
  dateLabel: 'January 1, 2027 · 11:11 PM',
  routePath: '/our-little-home',
  newYearPath: '/new-year-2027/',
});

/**
 * Resolves project assets safely in both Vite dev (publicDir is false,
 * so /scenes and /menu/img/our-little-home.svg live under /public) and
 * production builds (copied to dist/ root by firebaseMediaPlugin).
 */
export function resolveHomeAsset(path) {
  if (!path) return path;
  const resolved = mediaUrl(path);
  if (resolved !== path) return resolved;
  if (import.meta.env.DEV && /^\/(?:scenes|models|menu\/img\/our-little-home\.svg)/.test(path)) {
    return `/public${path}`;
  }
  return path;
}

function makeRoomImage(name, alt) {
  const base = `/scenes/our-little-home/${name}`;
  return Object.freeze({
    key: name,
    src: resolveHomeAsset(`${base}-768.webp`),
    srcSet: `${resolveHomeAsset(`${base}-480.webp`)} 480w, ${resolveHomeAsset(`${base}-768.webp`)} 768w, ${resolveHomeAsset(`${base}-1200.webp`)} 1200w`,
    sizes: '(max-width: 767px) calc(100vw - 32px), (max-width: 1180px) 54vw, 660px',
    width: 1200,
    height: 900,
    alt,
  });
}

function makeTodayImage(name, alt) {
  const base = `/scenes/our-little-home/${name}`;
  return Object.freeze({
    key: name,
    src: resolveHomeAsset(`${base}-768.webp`),
    srcSet: `${resolveHomeAsset(`${base}-480.webp`)} 480w, ${resolveHomeAsset(`${base}-768.webp`)} 768w`,
    sizes: '(max-width: 767px) calc(100vw - 32px), 520px',
    width: 768,
    height: 960,
    alt,
  });
}

export const ROOM_IDS = Object.freeze(['bedroom', 'kitchen', 'living', 'prayer']);

export const HOME_CONTENT = Object.freeze({
  title: HOME_META.title,
  dateLabel: HOME_META.dateLabel,
  hero: Object.freeze({
    eyebrow: HOME_META.dateLabel,
    heading: 'A little home for us.',
    subtitle: 'Two rooms today. One little dream we are patiently growing toward.',
    primaryCta: 'Come inside',
    secondaryCta: 'Read my letter',
    signatureCaption: 'FOR MY BEAUTIFUL CHICAAAA, FROM YOUR CHICOOOO.',
    image: Object.freeze({
      key: 'hero',
      desktopSrc: resolveHomeAsset('/scenes/our-little-home/hero-1200.webp'),
      desktopSrcSet: `${resolveHomeAsset('/scenes/our-little-home/hero-480.webp')} 480w, ${resolveHomeAsset('/scenes/our-little-home/hero-768.webp')} 768w, ${resolveHomeAsset('/scenes/our-little-home/hero-1200.webp')} 1200w`,
      mobileSrcSet: `${resolveHomeAsset('/scenes/our-little-home/hero-mobile-480.webp')} 480w, ${resolveHomeAsset('/scenes/our-little-home/hero-mobile-768.webp')} 768w`,
      sizes: '100vw',
      width: 1200,
      height: 750,
      alt: 'A modest Filipino home at quiet blue hour twilight, with two warmly glowing windows flanking a wooden front door and potted plants by the porch.',
    }),
  }),
  today: Object.freeze({
    sectionId: 'today',
    badge: 'TODAY · JANUARY 1, 2027',
    heading: 'Two rooms, one afternoon.',
    sharedCaption: 'An imagined little scene inspired by today — not photos of our actual bedrooms.',
    rooms: Object.freeze([
      Object.freeze({
        id: 'today-chico',
        label: "Chico's room",
        timeStamp: '11:55 AM · MY ROOM',
        detail: 'Finished a little earlier, warm light over folded cloth.',
        image: makeTodayImage(
          'today-chico',
          'An imagined modest bedroom after tidying, with neatly folded neutral linens, warm afternoon light, a glass of water, and a cleaning cloth on a wooden side table.',
        ),
      }),
      Object.freeze({
        id: 'today-chica',
        label: "Chica's room",
        timeStamp: '3:56 PM · YOUR ROOM',
        detail: 'Still putting things in order with steady care.',
        image: makeTodayImage(
          'today-chica',
          'An imagined modest bedroom being put in order in soft afternoon daylight, with folded clothes beside sage-green and ivory linens.',
        ),
      }),
    ]),
    paragraphs: Object.freeze([
      'ASAWAAAA KOOOO, NAKAKATUWA LANG POO NA PAREHO TAYONG NAGSIMULA NG TAONG ITO SA PAG-AAYOS NG KANYA-KANYA NATING KWARTO. ANG CHICOOOO MO, NAUBUSAN NG SIPAG NANG MAS MAAGA HSHSHSHHSSH! IKAW NAMAN, PATULOY PA RIN SA PAGLILINIS. 🥹',
      'PERO HABANG INIISIP KO YUN, NAISIP KO RIN KUNG GAANO KASARAP YUNG PANAHON NA KAHIT ORDINARYONG GAWAING BAHAY, MAAARI NA NATING GAWIN NANG MAGKASAMA.',
    ]),
    notesHeading: 'Two small reminders from today',
    notes: Object.freeze([
      Object.freeze({
        id: 'hydrate',
        text: '“STAY HYDRATED, ASAWAAAA!”',
        source: 'Your reminder · 1:30 PM',
      }),
      Object.freeze({
        id: 'rest',
        text: 'Magpahinga po.',
        source: 'Paraphrase of your 5:00 PM reminder to rest and sleep if I felt sleepy',
      }),
    ]),
  }),
  todayNotes: Object.freeze([
    '“STAY HYDRATED, ASAWAAAA!”',
    'Magpahinga po.',
  ]),
  verifiedQuotes: Object.freeze([
    "CAN'T WAIT! 😭",
    'BUT WE NEED TO. ♥️',
    "I'M SOOO EXCITEEED TO OUR FUTURE. ♥️",
  ]),
  words: Object.freeze({
    sectionId: 'the-words',
    heading: 'The words that stayed with me',
    quotes: Object.freeze([
      Object.freeze({ id: 'q1', text: "“CAN'T WAIT! 😭”", featured: false }),
      Object.freeze({ id: 'q2', text: '“BUT WE NEED TO. ♥️”', featured: true }),
      Object.freeze({ id: 'q3', text: "“I'M SOOO EXCITEEED TO OUR FUTURE. ♥️”", featured: false }),
    ]),
    caption: 'Your words, this afternoon · January 1, 2027',
    response: Object.freeze([
      "ASAWAAAA, ANG GANDA NG SINABI MO. PWEDE TAYONG MA-EXCITE SA KINABUKASAN HABANG HINDI MINAMADALI ANG MGA BAGAY. HINDI NATIN KAILANGANG MADALIIN ANG ORAS PARA MAIPAKITA NATING MAHAL NATIN ANG ISA'T ISA.",
      "LET'S KEEP LEARNING, GROWING, PRAYING, AND LOVING EACH OTHER WELL, ONE DAY AT A TIME.",
    ]),
    cta: 'Explore our little home',
  }),
  house: Object.freeze({
    sectionId: 'our-home',
    badge: 'SOMEDAY · LORD WILLING',
    heading: 'A home we are learning to build.',
    subtitle: 'A little imagined future, Lord willing.',
    disclosure: 'These four rooms are imagined scenes of a modest future we pray for — not photos of a house we already live in.',
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bedroom',
      number: '01',
      label: 'Bedroom',
      sceneTitle: 'The bedroom',
      mood: 'Rest, fresh sheets, and quiet mornings.',
      fallbackTone: 'sage',
      image: makeRoomImage(
        'bedroom',
        'An imagined small shared bedroom with a wooden bed frame, soft sage duvet, two pillows, a warm amber bedside lamp, two glasses of water, and two small capybara plushies side by side.',
      ),
      letter: Object.freeze([
        'IMAGINE, ASAWAAAA, PAGKATAPOS NATING MAGPALIT NG BEDSHEET AT MAG-AYOS NG KWARTO, MAGKATABI NA TAYONG MAGPAPAHINGA. AT PAG INANTOK KA, HINDI MO KAILANGANG MAGPAPUYAT PARA LANG MAKASAMA AKO. MAY PAHINGA TAYO, MAY KAPAYAPAAN, AT MAY MGA ORDINARYONG UMAGANG SABAY NATING SISIMULAN, LORD WILLING.',
      ]),
      objects: Object.freeze([
        Object.freeze({
          id: 'water',
          label: 'Glass of water',
          hotspot: Object.freeze({ x: 23, y: 60 }),
          note: 'DRINK WATER POOO, ASAWAAAA KOOOO. 🥹',
          caption: 'A small bedside reminder of the way we look after each other.',
        }),
        Object.freeze({
          id: 'capybaras',
          label: 'Capybaras',
          hotspot: Object.freeze({ x: 49, y: 56 }),
          note: 'MAY PWESTO NA RIN PARA KINA CHICOOOBARA AT CHICAAABARAAA!',
          caption: 'CHICOOOBARA belongs to Chica · CHICAAABARAAA belongs to Chico.',
        }),
        Object.freeze({
          id: 'lamp',
          label: 'Lamp',
          hotspot: Object.freeze({ x: 18, y: 51 }),
          note: 'PAHINGA KA NA POO. MAY BUKAS PA.',
          caption: 'Warm light at the end of an ordinary day.',
        }),
      ]),
    }),
    Object.freeze({
      id: 'kitchen',
      number: '02',
      label: 'Kitchen',
      sceneTitle: 'The kitchen',
      mood: 'Warm mornings and learning side by side.',
      fallbackTone: 'honey',
      image: makeRoomImage(
        'kitchen',
        'An imagined compact Philippines-inspired kitchen with warm wooden counters, two ceramic coffee mugs, simple breakfast plates, and soft morning window light.',
      ),
      letter: Object.freeze([
        'GUSTO KONG MARANASAN YUNG SIMPLENG UMAGA NA MAGTATANONG AKO KUNG ANONG GUSTO MONG KAININ, TAPOS SABAY TAYONG MAG-AAYOS NG MESA. MAY MGA PAGKAING MATUTUTUHAN NATIN AT MAY MGA RECIPE NA BAKA MAGKAMALI TAYO SA TIMPLA HSHSHSHHSSH. PERO MASAYA AKONG MATUTONG MAGLUTO AT MAG-ALAGA KAPAG KASAMA KITA.',
      ]),
      objects: Object.freeze([
        Object.freeze({
          id: 'mugs',
          label: 'Two mugs',
          hotspot: Object.freeze({ x: 42, y: 74 }),
          note: "ISANG TIMPLA PARA SA'YO, ISANG TIMPLA PARA SA'KIN.",
          caption: 'Shared quietly before the day starts.',
        }),
        Object.freeze({
          id: 'plate',
          label: 'Breakfast plate',
          hotspot: Object.freeze({ x: 61, y: 80 }),
          note: 'KAIN KA POO MUNA, MAHAL KOOOO.',
          caption: 'Simple care made into a habit.',
        }),
        Object.freeze({
          id: 'recipe',
          label: 'Small recipe card',
          hotspot: Object.freeze({ x: 35.5, y: 51 }),
          note: 'SUMUBOK TAYO NG BAGONG RECIPE, TAYONG DALAWA.',
          caption: 'Room to laugh when the seasoning is off.',
        }),
      ]),
    }),
    Object.freeze({
      id: 'living',
      number: '03',
      label: 'Living room',
      sceneTitle: 'The living room / terrace',
      mood: 'Unhurried stories and peaceful silence.',
      fallbackTone: 'olive',
      image: makeRoomImage(
        'living',
        'An imagined modest warm living room with a fabric sofa, folded sage throw, wooden bookshelf, potted plants, and an open window looking toward a simple terrace at late afternoon.',
      ),
      letter: Object.freeze([
        "SA MGA ARAW NA PAGOD TAYO, GUSTO KONG MAY PANAHON TAYONG MAKINIG SA ISA'T ISA. MAAARING MAGKWENTUHAN TAYO O MANAHIMIK MUNA. AT KAPAG MAY SARILI KANG GUSTONG GAWIN O PAHINGA NA KAILANGAN MO, GUSTO KONG MA-RESPECT KO RIN YUN. ANG GANDA NG TAHANANG MAY PUWANG PARA SA PAGMAMAHAL AT KAPAYAPAAN.",
      ]),
      objects: Object.freeze([
        Object.freeze({
          id: 'sofa',
          label: 'Sofa',
          hotspot: Object.freeze({ x: 35, y: 66 }),
          note: 'KWENTO KA LANG POO. NAKIKINIG ANG CHICOOOO MOOO.',
          caption: 'A place where no story feels too small.',
        }),
        Object.freeze({
          id: 'window',
          label: 'Window',
          hotspot: Object.freeze({ x: 78, y: 42 }),
          note: 'MUNTING PAHINGA HABANG PALUBOG ANG ARAW.',
          caption: 'Soft dusk breeze from a simple terrace.',
        }),
        Object.freeze({
          id: 'plant',
          label: 'Plant',
          hotspot: Object.freeze({ x: 65, y: 66 }),
          note: 'MGA BAGAY NA INAALAGAAN, UNTI-UNTING LUMALAGO.',
          caption: 'Quiet patience, watered day by day.',
        }),
      ]),
    }),
    Object.freeze({
      id: 'prayer',
      number: '04',
      label: 'Prayer corner',
      sceneTitle: 'The prayer corner',
      mood: 'Humble trust in His timing.',
      fallbackTone: 'cocoa',
      image: makeRoomImage(
        'prayer',
        'An imagined quiet prayer corner with a simple wooden chair, small side table, an open Bible with unreadable blurred pages, an unbranded linen notebook, and warm late-afternoon light.',
      ),
      letter: Object.freeze([
        "ASAWAAAA KOOOO, GUSTO KONG MATUTUNAN NATING ILAPIT SA PANGINOON ANG MGA PANGARAP NATIN, ANG MGA DESISYON NATIN, PATI ANG MGA BAGAY NA HINDI PA NATIN NAKIKITA. NAWA'Y MATUTO RIN TAYONG MAGING MAPAGPAKUMBABA, MAPAGPASENSYA AT MAPAGMAHAL SA ISA'T ISA.",
      ]),
      scriptureNote: Object.freeze({
        references: Object.freeze(['Matthew 19:26', 'Philippians 4:13', 'Proverbs 16:9']),
        reflection: 'We hold these verses close not as guarantees of a specific timetable or house, but as reminders to walk humbly, ask for wisdom, and entrust our steps to the Lord.',
      }),
      objects: Object.freeze([
        Object.freeze({
          id: 'bible',
          label: 'Bible',
          hotspot: Object.freeze({ x: 56, y: 52 }),
          note: 'MAY THE LORD GUIDE OUR STEPS.',
          caption: 'Proverbs 16:9 · Learning to plan with open hands.',
        }),
        Object.freeze({
          id: 'bracelets',
          label: 'Two bracelets',
          hotspot: Object.freeze({ x: 60, y: 36 }),
          note: 'OUR MATCHING REMINDERS — MATTHEW 19:26 AT PHILIPPIANS 4:13.',
          caption: 'Matthew 19:26 belongs to Chico · Philippians 4:13 belongs to Chica.',
          media: Object.freeze({
            src: resolveHomeAsset('/scenes/bound-together/both-wood-editorial.webp'),
            alt: 'Two matching engraved bracelets resting on warm wood: Matthew 19:26 belonging to Chico and Philippians 4:13 belonging to Chica.',
            width: 960,
            height: 640,
          }),
        }),
        Object.freeze({
          id: 'notebook',
          label: 'Notebook',
          hotspot: Object.freeze({ x: 70, y: 59 }),
          note: 'MGA PANALANGING IPINAGKAKATIWALA NATIN KAY LORD.',
          caption: 'Quiet pages for gratitude, patience, and prayer.',
        }),
      ]),
    }),
  ]),
  prayerSection: Object.freeze({
    sectionId: 'prayer',
    eyebrow: 'A QUIET PAUSE',
    heading: 'A prayer for the home we hope to build',
    paragraphs: Object.freeze([
      'LORD, SALAMAT PO SA BAGONG TAON AT SA BUHAY NG BABAENG MAHAL KO. SALAMAT PO SA MGA ORDINARYONG ARAW NA BINIBIGYAN NINYO NG KAHULUGAN SA AMING DALAWA.',
      "TULUNGAN NINYO PO KAMING MAGING MATIYAGA SA MGA BAGAY NA KAILANGAN NAMING PAGHINTAYAN, MAGING MATAPAT SA AMING MGA SALITA, AT MAGING MAINGAT SA PUSO NG ISA'T ISA. GABAYAN NINYO PO KAMI SA MGA DESISYON NAMIN AT TURUAN NINYO KAMING MAHALIN ANG ISA'T ISA NANG MAY PAG-UNAWA AT PAGMAMALASAKIT.",
      "KUNG IPAGKAKALOOB NINYO PO SA AMIN ANG TAHANANG PINAPANGARAP NAMIN, NAWA'Y MAGING TAHANAN ITO NG PANANAMPALATAYA, KAPAYAPAAN, PAGPAPATAWAD AT PAGMAMAHAL.",
      'AT HABANG HINDI PA DUMARATING ANG PANAHONG IYON, TULUNGAN NINYO PO AKONG MAGING MABUTI SA KANYA NGAYON, SA MGA MUNTING PARAAN NA KAYA KONG GAWIN ARAW-ARAW.',
      "IN JESUS' NAME, AMEN.",
    ]),
  }),
  letterSection: Object.freeze({
    sectionId: 'letter',
    eyebrow: 'NOT SOMEDAY. ALSO TODAY.',
    heading: 'My dearest Chicaaaa,',
    salutation: 'MY DEAREST CHICAAAA, MY BEAUTIFUL ASAWAAAA KOOOO,',
    paragraphs: Object.freeze([
      "ANG SIMPLE LANG NG PINAG-UUSAPAN NATIN KANINANG HAPON. NAGLILINIS TAYO NG MAGKAHIWALAY NATING KWARTO, NAGKUKWENTUHAN KUNG TAPOS NA BA ANG ISA'T ISA, AT NAGPAPAALALAHANAN NA UMINOM NG TUBIG AT MAGPAHINGA.",
      "PERO MAY SINABI KA NA NAPAKAGANDANG BAUNIN SA PAGSISIMULA NATIN NG TAONG ITO. “CAN'T WAIT! BUT WE NEED TO.” 🥹❤️",
      'ANG SARAP MALAMAN NA MAY KINABUKASAN TAYONG PAREHONG SABIK NA MARANASAN. AT ANG GANDA RIN NA ALAM NATIN NA MAY MGA BAGAY NA KAILANGANG BIGYAN NG ORAS, PAGHAHANDA, PANALANGIN AT TAMANG PAGPAPASYA.',
      "KAYA ITONG MUNTING TAHANAN NA GINAWA KO PARA SA'YO, HINDI ITO PANGAKONG BUKAS AY MANGYARI AGAD ANG LAHAT NG NARIRITO. ISA LANG ITONG MUNTING PAGLALARAWAN NG MGA SIMPLE AT MAGAGANDANG BAGAY NA PINAPANGARAP KONG MARANASAN KASAMA KA, LORD WILLING.",
      "GUSTO KITANG IPAGTIMPLA NG PABORITO MONG INUMIN. GUSTO KONG MAKASAMA KA SA MGA UMAGANG NAG-AAYOS TAYO NG KAMA, SA MGA HAPONG NAGLULUTO TAYO, AT SA MGA GABING NAGPAPAHINGA AT NANANALANGIN TAYO. GUSTO KONG MAGKAROON TAYO NG PUWANG PARA MAKINIG, MAKIPAG-USAP, AT MAGING SARILI NATIN.",
      "PERO ASAWAAAA, HINDI KO KAILANGANG HINTAYIN ANG ARAW NA IISANG BUBONG NA ANG KANLUNGAN NATIN PARA MAIPAKITA SA'YO ANG PAGMAMAHAL KO. MAY MAGAGAWA AKO NGAYON. MAAARI KITANG PAKINGGAN NANG MAS MABUTI, MAGING MAS MAINGAT SA MGA SALITA KO, ALALAHANIN ANG MGA BAGAY NA MAHALAGA SA'YO, AT RESPETUHIN ANG ORAS AT PAHINGA MO.",
      'YUNG MAGANDANG FUTURE NA INAABANGAN NATIN, GUSTO KONG SIMULAN SA MGA MABUTING BAGAY NA GAGAWIN NATIN SA KASALUKUYAN, KAHIT PAUNTI-UNTI.',
      "THANK YOU FOR MAKING THE FIRST DAY OF 2027 FEEL SO WARM, MAHAL KOOOO. SA MGA MUNTING UPDATE MO, SA PAG-AALALA MO SA'KIN, SA MGA PANALANGIN NATIN, AT SA PAGBABAHAGI MO NG SAYA AT EXCITEMENT PARA SA FUTURE NATIN.",
      "LET'S KEEP THAT DREAM CLOSE TO OUR HEARTS, AND LET THE LORD GUIDE US IN HIS PERFECT TIMING. NO RUSH, MY LOVE. FOR NOW, I'M GRATEFUL FOR TODAY, AND I WANT TO KEEP LEARNING HOW TO LOVE YOU WELL.",
      'MAHAL NA MAHAL NA MAHAL KITAAAA, ASAWAAAAAAA KOOOOOOOO.',
    ]),
    signOff: 'WITH ALL MY LOVE,',
    signature: 'YOUR CHICOOOO. ❤️',
    closingLine: 'A home is something we build with care, long before we share a key.',
    actions: Object.freeze({
      exploreAgain: 'Explore the rooms again',
      newYear: 'Revisit our New Year letter',
      library: 'Return to our library',
    }),
  }),
  // Backwards-friendly top-level references matching spec data shape
  prayer: Object.freeze([
    'LORD, SALAMAT PO SA BAGONG TAON AT SA BUHAY NG BABAENG MAHAL KO. SALAMAT PO SA MGA ORDINARYONG ARAW NA BINIBIGYAN NINYO NG KAHULUGAN SA AMING DALAWA.',
    "TULUNGAN NINYO PO KAMING MAGING MATIYAGA SA MGA BAGAY NA KAILANGAN NAMING PAGHINTAYAN, MAGING MATAPAT SA AMING MGA SALITA, AT MAGING MAINGAT SA PUSO NG ISA'T ISA. GABAYAN NINYO PO KAMI SA MGA DESISYON NAMIN AT TURUAN NINYO KAMING MAHALIN ANG ISA'T ISA NANG MAY PAG-UNAWA AT PAGMAMALASAKIT.",
    "KUNG IPAGKAKALOOB NINYO PO SA AMIN ANG TAHANANG PINAPANGARAP NAMIN, NAWA'Y MAGING TAHANAN ITO NG PANANAMPALATAYA, KAPAYAPAAN, PAGPAPATAWAD AT PAGMAMAHAL.",
    'AT HABANG HINDI PA DUMARATING ANG PANAHONG IYON, TULUNGAN NINYO PO AKONG MAGING MABUTI SA KANYA NGAYON, SA MGA MUNTING PARAAN NA KAYA KONG GAWIN ARAW-ARAW.',
    "IN JESUS' NAME, AMEN.",
  ]),
  finalLetter: Object.freeze([
    'MY DEAREST CHICAAAA, MY BEAUTIFUL ASAWAAAA KOOOO,',
    "ANG SIMPLE LANG NG PINAG-UUSAPAN NATIN KANINANG HAPON. NAGLILINIS TAYO NG MAGKAHIWALAY NATING KWARTO, NAGKUKWENTUHAN KUNG TAPOS NA BA ANG ISA'T ISA, AT NAGPAPAALALAHANAN NA UMINOM NG TUBIG AT MAGPAHINGA.",
    "PERO MAY SINABI KA NA NAPAKAGANDANG BAUNIN SA PAGSISIMULA NATIN NG TAONG ITO. “CAN'T WAIT! BUT WE NEED TO.” 🥹❤️",
    'ANG SARAP MALAMAN NA MAY KINABUKASAN TAYONG PAREHONG SABIK NA MARANASAN. AT ANG GANDA RIN NA ALAM NATIN NA MAY MGA BAGAY NA KAILANGANG BIGYAN NG ORAS, PAGHAHANDA, PANALANGIN AT TAMANG PAGPAPASYA.',
    "KAYA ITONG MUNTING TAHANAN NA GINAWA KO PARA SA'YO, HINDI ITO PANGAKONG BUKAS AY MANGYARI AGAD ANG LAHAT NG NARIRITO. ISA LANG ITONG MUNTING PAGLALARAWAN NG MGA SIMPLE AT MAGAGANDANG BAGAY NA PINAPANGARAP KONG MARANASAN KASAMA KA, LORD WILLING.",
    "GUSTO KITANG IPAGTIMPLA NG PABORITO MONG INUMIN. GUSTO KONG MAKASAMA KA SA MGA UMAGANG NAG-AAYOS TAYO NG KAMA, SA MGA HAPONG NAGLULUTO TAYO, AT SA MGA GABING NAGPAPAHINGA AT NANANALANGIN TAYO. GUSTO KONG MAGKAROON TAYO NG PUWANG PARA MAKINIG, MAKIPAG-USAP, AT MAGING SARILI NATIN.",
    "PERO ASAWAAAA, HINDI KO KAILANGANG HINTAYIN ANG ARAW NA IISANG BUBONG NA ANG KANLUNGAN NATIN PARA MAIPAKITA SA'YO ANG PAGMAMAHAL KO. MAY MAGAGAWA AKO NGAYON. MAAARI KITANG PAKINGGAN NANG MAS MABUTI, MAGING MAS MAINGAT SA MGA SALITA KO, ALALAHANIN ANG MGA BAGAY NA MAHALAGA SA'YO, AT RESPETUHIN ANG ORAS AT PAHINGA MO.",
    'YUNG MAGANDANG FUTURE NA INAABANGAN NATIN, GUSTO KONG SIMULAN SA MGA MABUTING BAGAY NA GAGAWIN NATIN SA KASALUKUYAN, KAHIT PAUNTI-UNTI.',
    "THANK YOU FOR MAKING THE FIRST DAY OF 2027 FEEL SO WARM, MAHAL KOOOO. SA MGA MUNTING UPDATE MO, SA PAG-AALALA MO SA'KIN, SA MGA PANALANGIN NATIN, AT SA PAGBABAHAGI MO NG SAYA AT EXCITEMENT PARA SA FUTURE NATIN.",
    "LET'S KEEP THAT DREAM CLOSE TO OUR HEARTS, AND LET THE LORD GUIDE US IN HIS PERFECT TIMING. NO RUSH, MY LOVE. FOR NOW, I'M GRATEFUL FOR TODAY, AND I WANT TO KEEP LEARNING HOW TO LOVE YOU WELL.",
    'MAHAL NA MAHAL NA MAHAL KITAAAA, ASAWAAAAAAA KOOOOOOOO.',
    'WITH ALL MY LOVE,\nYOUR CHICOOOO. ❤️',
  ]),
});
