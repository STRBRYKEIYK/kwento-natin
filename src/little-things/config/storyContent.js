import { ASSETS } from './experienceConfig.js';

export const STORY_CONTENT = Object.freeze({
  opening: Object.freeze({
    time: '11:11 PM',
    date: 'DECEMBER 27, 2026',
    title: 'THE LITTLE THINGS I KEEP',
    subtitle: 'A LITTLE PIECE OF YOU, WHEREVER I GO.',
    epigraph:
      'SOME MOMENTS ARE SMALL ENOUGH TO FIT IN A POCKET, YET PRECIOUS ENOUGH TO KEEP IN MY HEART.',
    envelopeTo: 'PARA KAY CHICA',
    envelopeFrom: 'MULA SA CHICOOO MO · DEC 27, 2026',
    openPrompt: 'PINDUTIN ANG WAX SEAL PARA BUKSAN ANG SULAT MO',
    openButton: 'BUKSAN ANG SOBRE',
  }),

  chapterOne: Object.freeze({
    eyebrow: 'KABANATA ISA',
    title: 'LIHAM NG PASASALAMAT',
    postmark: 'DEC 27 · 11:11 PM',
    salutation: 'MY DEAREST CHICAAAA KOOOO,',
    paragraphs: Object.freeze([
      'THANK YOU POO FOR TODAY.',
      'SALAMAT SA MGA SALITANG NAGTURO SAAKIN, SA MGA KWENTONG IBINAHAGI MO, AT SA MGA MUNTING SANDALING PINAGSAMAHAN NATIN.',
      'MAY TAMIS AT MAY PAIT DIN PALA ANG PAGMAMAHAL. ANG TAMIS AY NAPAKASARAP ALALAHANIN, AT ANG PAIT AY MAAARING MAGING MAHALAGANG ARAL.',
      'GUSTO KONG GAMITIN ANG MGA ARAL NA YON PARA MAS MATUTO, LUMAGO, AT MAGING MAS MABUTING TAO SA TULONG AT BIYAYA NG PANGINOON.',
      'MAHAL NA MAHAL KITAAAA, ASAWAAA KOOOO.',
    ]),
    signoff: 'PALAGING NAGPAPASALAMAT,',
    signature: 'ANG CHICOOO MO',
  }),

  chapterTwo: Object.freeze({
    eyebrow: 'KABANATA DALAWA',
    title: 'MGA MUNTING ALAALA NGAYONG ARAW',
    subtitle:
      'ANIM NA MUNTING ALAALA MULA NGAYONG DECEMBER 27, 2026. PINDUTIN ANG KAHIT ALIN PARA BALIKTARIN AT BASAHIN ANG SULAT SA LIKOD.',
    keepsakes: Object.freeze([
      {
        id: 'oatmeal',
        index: '01',
        artifactStyle: 'polaroid',
        stamp: 'UMAGANG KWENTUHAN',
        date: 'DEC 27, 2026',
        title: 'THE SWEETEST BREAKFAST',
        shortCaption:
          'ANG UMAGANG KWENTUHAN NATIN TUNGKOL SA SOBRANG TAMIS KONG OATMEAL.',
        asset: ASSETS.oatmeal,
        backTitle: 'ANG PINAKAMATAMIS NA UMAGA',
        backNote:
          'KAHIT SIMPLENG USAPAN LANG SA UMAGA, NAPAKASARAP NA AGAD NG ARAW KO DAHIL NAKAKATAWANAN KITA TUNGKOL SA SOBRANG TAMIS KONG OATMEAL. IBA TALAGA ANG LIWANAG NG ARAW KAPAG IKAW ANG UNANG KAUSAP KO.',
        detailTag: 'UMAGANG ALAALA',
      },
      {
        id: 'royal-pasta',
        index: '02',
        artifactStyle: 'receipt',
        stamp: 'TOTOO · GRAB',
        date: 'DEC 27, 2026',
        title: 'A ROYAL LITTLE DELIVERY',
        shortCaption:
          'ANG DALAWANG ROYAL CREAMY MUSHROOM TRUFFLE PASTA KITS NA PINADALA KO SA’YO SA GRAB.',
        asset: ASSETS.pasta,
        backTitle: 'DALAWANG KIT, ISANG PAG-AALAGA',
        backNote:
          'KAHIT MALAYO AKO, MGA GANITONG MUNTING PADALA ANG PABORITO KONG PARAAN PARA IPARAMDAM SA’YO NA “KUMAIN KA NA POO, ASAWAAA KOOOO.” SANA NAPANGITI KA KAHIT PAPAANO.',
        detailTag: 'GRAB KEEPSAKE',
        receiptMeta: '2× ROYAL CREAMY MUSHROOM TRUFFLE PASTA · DEC 27, 2026 · 3:35 PM',
      },
      {
        id: 'chicooobara-photoshoot',
        index: '03',
        artifactStyle: 'photoshoot',
        stamp: 'TOTOO · 2 LITRATO',
        date: 'DEC 27, 2026',
        title: "CHICOOOBARA'S PHOTOSHOOT",
        shortCaption:
          'ANG CUTE MONG LITRATO NI CHICOOOBARA KASAMA ANG PASTA — AT SI NAKA (ANG BLUE-HAIRED DOLL NA NAKA-NGANGA!) NA SUMISILIP SA LIKOD.',
        asset: ASSETS.chicobaraPasta,
        secondaryAsset: ASSETS.chicobaraBag,
        primaryLabel: 'KASAMA ANG PASTA BOXES',
        secondaryLabel: 'KASAMA ANG GRAB BAG',
        backTitle: 'ANG PINAKACUTE NA MGA BISITA',
        backNote:
          'NAPANGITI TALAGA AKO NUNG NAKITA KONG NAKA-POSE SI CHICOOOBARA SA TABI NG TRUFFLE PASTA — HABANG SUMISILIP SI NAKA SA LIKOD NA NAKA-NGANGA! KAHIT SIMPLENG TANGHALIAN, NAGAGAWANG CUTE AT MEMORABLE KAPAG IKAW.',
        detailTag: 'PLUSHIE FRAME',
      },
      {
        id: 'birthday-card',
        index: '04',
        artifactStyle: 'folded-card',
        stamp: 'TOTOO · DEC 7 → DEC 27',
        date: 'MULING NAKITA NGAYON',
        title: 'A BIRTHDAY CARD WORTH KEEPING',
        shortCaption:
          'ANG CAFÉ MARY GRACE CHEESECAKE SURPRISE PARA KAY TITA NOONG DECEMBER 7, 2026, AT ANG HANDWRITTEN BIRTHDAY CARD NA MULI MONG NAKITA NGAYON.',
        asset: ASSETS.maryGraceCard,
        secondaryAsset: ASSETS.maryGraceTag,
        primaryLabel: 'HANDWRITTEN CARD',
        secondaryLabel: 'CAFÉ MARY GRACE TAG',
        backTitle: 'MGA SALITANG HINDI KUMUKUPAS',
        backNote:
          'NUNG NAKITA MO ULIT ANG SULAT-KAMAY NA CARD NA YON NGAYON, NAALALA KO ULIT ANG SAYA NG CHEESECAKE SURPRISE PARA KAY MAMA MO NOONG DECEMBER 7. ANG TOTOO AT TAOS-PUSONG PAG-AALAGA, HINDI NAWAWALA.',
        detailTag: 'HANDWRITTEN CARD',
      },
      {
        id: 'alagang-chicooo',
        index: '05',
        artifactStyle: 'linen-tag',
        stamp: 'TOTOONG LITRATO',
        date: 'LAGING INIINGATAN',
        title: 'ALAGANG CHICOOO',
        shortCaption:
          'ANG MALAMBING MONG MGA SALITA NUNG NAALALA MO ANG MGA CARE ITEMS NA PINADALA KO SA’YO.',
        asset: ASSETS.alagangChicooo,
        backTitle: 'NAALALA NANG MAY LAMBING',
        backNote:
          'SOBRANG SARAP SA PUSO MARINIG NA NAALALA MO PA RIN ANG MGA MUNTING CARE ITEMS NA PINADALA KO. HINDI POO SA LAKI NG PADALA NASUSUKAT — KUNDI SA PAGPAPARAMDAM NA LAGI KANG INAAALAGAAN.',
        detailTag: 'ALAGANG CHICOOO',
      },
      {
        id: 'experimental-dinner',
        index: '06',
        artifactStyle: 'recipe-note',
        stamp: 'GABING KWENTO',
        date: 'DEC 27, 2026',
        title: 'OUR EXPERIMENTAL DINNER',
        shortCaption:
          'ANG NAKAKATAWA MONG KWENTO TUNGKOL SA PAGKAIN NG BURGER PATTY AT SINIGANG NA BANGUS NANG MAGKASAMA.',
        asset: ASSETS.experimentalDinner,
        backTitle: 'IKAW LANG ANG MAKAKAGAWA NIYAN',
        backNote:
          'BURGER PATTY AT SINIGANG NA BANGUS — NAPAKALUPET NA COMBINATION, NAPATAWA MO TALAGA AKO! BALANG ARAW, GUSTO KONG MAKASABAY KANG KUMAIN AT TIKMAN LAHAT NG EXPERIMENTAL DINNERS MO NANG MAGKATABI.',
        detailTag: 'KWENTONG HAPUNAN',
      },
    ]),
  }),

  chapterThree: Object.freeze({
    eyebrow: 'KABANATA TATLO',
    title: 'MAY DALA AKONG BAHAGI MO',
    subtitle:
      'BUKSAN ANG MALETA PARA MAKITA ANG MGA MUNTING YAMAN NA ITINABI KO SA MGA GAMIT KO SA BIYAHE.',
    bannerMessage:
      'SAAN MAN AKO MAKARATING, MAY MUNTING BAHAGI NG PAGMAMAHAL MO NA DALA-DALA KO.',
    luggageTag: 'BANNA · DEC 28–30',
    items: Object.freeze([
      {
        id: 'photobooth',
        label: 'PHOTOBOOTH PICTURES',
        tag: 'BULSA 01',
        asset: ASSETS.photoboothStrip,
        secondaryAsset: ASSETS.photoboothBefore,
        position: 'top-left',
        message:
          'SA TUWING SINISILIP KO ANG PHOTOBOOTH STRIPS NATIN, NAAALALA KO AGAD ANG TAWA MO SA LIKOD NG KURTINA. LAGI KO ITONG ITINATAGO NA PARANG PATUNAY NG MGA PABORITO KONG ARAW.',
      },
      {
        id: 'travel-essentials',
        label: 'TRAVEL ESSENTIALS',
        tag: 'POUCH 02',
        asset: ASSETS.travelEssentials,
        position: 'top-right',
        message:
          'DALA-DALA NG MGA TRAVEL ESSENTIALS NA BIGAY MO ANG PAG-AALAGA MO SA BAWAT KILOMETRO. BAWAT MUNTING BAGAY NA INIHANDA MO, PARANG YAKAP NA RIN SA BIYAHE.',
      },
      {
        id: 'sunflower-crochet',
        label: 'SUNFLOWER CROCHET',
        tag: 'GILID 03',
        asset: ASSETS.sunflowerCrochet,
        position: 'bottom-left',
        message:
          'HINDI NALALANTA ANG SUNFLOWER CROCHET NA BIGAY MO — ISANG GINTONG PAALALA NA GAWA NG MGA KAMAY MO NA NAGDADALA NG LIWANAG SAAN MAN AKO MAGPUNTA.',
      },
      {
        id: 'chicaaabaraaa',
        label: 'CHICAAABARAAA',
        tag: 'LOOB 04',
        asset: ASSETS.chicaaabaraaa,
        position: 'bottom-right',
        message:
          'KASAMA KO SI CHICAAABARAAA DITO SA BIYAHE — ANG PINAKAMALAMBOT NA MUNTING BAHAGI NG TAHANAN, KASAMA KO HANGGANG SA MAKABALIK AT MAKAKWENTUHAN KITA ULIT.',
      },
    ]),
  }),

  chapterFour: Object.freeze({
    eyebrow: 'KABANATA APAT',
    title: 'TATLONG ARAW SA ILOCOS',
    tripLabel: 'BANNA, ILOCOS NORTE · DECEMBER 28 – 30, 2026',
    asset: ASSETS.ilocosRoadtrip,
    stops: Object.freeze([
      {
        id: 'day-1',
        date: 'DEC 28',
        label: 'PAPUNTANG NORTE',
        skyMood: 'morning',
        progress: 0.14,
        note: 'MAAGANG LIWANAG SA DAAN PA-NORTE, TAHIMIK NA PAG-IISIP, AT MGA MUNTING BAGAY SA BULSA NA NAGPAPAALALA SA’YO.',
      },
      {
        id: 'day-2',
        date: 'DEC 29',
        label: 'BUKID AT BUNDOK NG BANNA',
        skyMood: 'golden',
        progress: 0.52,
        note: 'BERDENG PALAYAN, SARIWANG HANGIN SA BUNDOK, AT MAINIT NA SIKAT NG ARAW — MGA TANAWING ITATABI KO PARA IKUKWENTO SA’YO.',
      },
      {
        id: 'day-3',
        date: 'DEC 30',
        label: 'MGA KWENTO PAG-UWI',
        skyMood: 'dusk',
        progress: 0.88,
        note: 'NAG-IIPON NG MGA LITRATO AT KWENTO MULA SA NORTE, MASAYANG BABALIK PARA IBAHAGI LAHAT NG YON SA’YO.',
      },
    ]),
    messages: Object.freeze([
      'MAMIMISS KITA SA TATLONG ARAW NA NASA ILOCOS AKO, ASAWAAA KOOOO.',
      'IKUKWENTO KO SAYO YUNG MGA MAGAGANDANG MAKIKITA KO ROON.',
      'SANA SA SUSUNOD, MGA GAMIT NA NATING DALAWA ANG INIHAHANDA KO PARA SA BIYAHE.',
    ]),
  }),

  chapterFive: Object.freeze({
    eyebrow: 'KABANATA LIMA',
    title: 'ANG MUNTING FARMHOUSE NATIN',
    conceptBadge: 'PINAPANGARAP NA KONSEPTO LANG',
    disclaimer:
      'ISANG PINAPANGARAP NA KONSEPTO LANG POO ITO — HINDI PA AKTWAL NA ARCHITECTURAL PLAN. ISANG TAHIMIK NA PANGARAP NA PAUNTI-UNTING MAAYOS ANG LUMANG BAHAY NI LOLA SA BANNA, ILOCOS NORTE, KUNG KAKAYANIN.',
    details: Object.freeze([
      {
        id: 'farmhouse',
        label: 'RUSTIC FARMHOUSE',
        caption:
          'LUMANG KAHOY, BATO, AT BUKAS NA BINTANA — PAUNTI-UNTING PAG-AAYOS SA LUMANG BAHAY NI LOLA PARA MANATILI ANG INIT AT ALAALA NITO.',
        asset: ASSETS.farmhouseHero,
      },
      {
        id: 'veranda',
        label: 'VERANDA AT KAPE',
        caption:
          'TAHIMIK NA KAHOY NA VERANDA NA MAY DALAWANG TASA NG KAPE SA MAGKATABING PWESTO, NAKATANAW SA BUNDOK TUWING UMAGA.',
        asset: ASSETS.farmhouseVeranda,
      },
      {
        id: 'garden',
        label: 'MAGANDANG HARDIN',
        caption:
          'NAMUMULAKLAK NA HARDIN AT HALAMAN SA PALIGID NG BAKURAN, MAY PRESKONG HANGIN MULA SA PALAYAN.',
        asset: ASSETS.farmhouseHero,
      },
      {
        id: 'kitchen',
        label: 'MALUWAG NA KUSINA',
        caption:
          'MAINIT AT MALUWAG NA KUSINA PARA SA MAHINAHONG ALMUSAL, MGA RECIPE NATIN, AT MGA EXPERIMENTAL DINNERS.',
        asset: ASSETS.farmhouseInterior,
      },
      {
        id: 'office',
        label: 'SARILING HOME OFFICE',
        caption:
          'MAALIWALAS NA HOME OFFICE NA NAKABUKAS SA HARDIN — TAHIMIK NA SULOK PARA MAGTRABAHO AT MANGARAP NANG WALANG MADALI.',
        asset: ASSETS.farmhouseInterior,
      },
      {
        id: 'garage',
        label: 'GARAHE PARA KAY CHOCO',
        caption:
          'MAY BUBONG NA GARAHE PARA LAGING LIGTAS AT TUYO SI CHOCO, HANDA SA SUSUNOD NATING BIYAHE.',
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
    eyebrow: 'HULING KABANATA',
    title: 'PANALANGIN NGAYONG GABI',
    paragraphs: Object.freeze([
      'DALANGIN KO NGAYONG GABI ANG KAGALINGAN NI PAPA, ANG KALAKASAN NI MAMA, AT ANG MAAYOS NA KALAGAYAN NG BUONG PAMILYA MO.',
      'DALANGIN KO RIN NA BIGYAN KA NG PANGINOON NG MAGINHAWANG PAKIRAMDAM, MAHIMBING NA PAHINGA, AT KAPANATAGAN NG PUSO.',
      'HINDI MO KAILANGANG SUMAGOT SA LIHAM NA ITO, MAHAL KOOOO.',
      'I JUST WANTED TO LEAVE YOU SOMETHING BEAUTIFUL BEFORE THE DAY ENDS.',
    ]),
    closingDeclaration:
      'I LOVEEEEEE YOUUUUUUUU SOOOO MUCHHHHHH ASAWAAAAAAA KOOOOOOO!',
    signoff: 'ALWAYS WITH LOVE,',
    signature: 'YOUR CHICO.',
  }),
});
