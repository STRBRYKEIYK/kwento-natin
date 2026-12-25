import { ASSETS } from './experienceConfig.js';

export const STORY_CONTENT = Object.freeze({
  chapter01: Object.freeze({
    eyebrow: '11:11 AM · FOR MY CHICA',
    headline: 'Some things are worth waiting for.',
    message:
      "ASAWAAAA KOOOO, MAY MUNTING INIHANDA POO AKO PARA SA'YO. PERO MAY TAMANG ORAS POO PARA MAIPAKITA KO SA'YO ANG BUONG KWENTO.",
    closing: 'Meet me here again at 11:11 PM, my love.',
    envelopeLabel: 'For Chica',
    sealMonogram: '11:11',
    journeyStartLabel: '11:11 AM',
    journeyEndLabel: '11:11 PM',
    footnote: 'Opens automatically at 11:11 PM · Philippine Standard Time',
  }),

  chapter02: Object.freeze({
    eyebrow: '11:11 PM · REVEALED FOR CHICA',
    revealTitle: 'Bound Together by Faith',
    revealSubtitle: 'Two Bracelets. Two Hearts. One Faithful God.',
    headline: 'Some gifts are meant to be worn. Others are meant to be remembered.',
    message:
      'ASAWAAAA KOOOO, KAGABI, MAY IPINAKITA KA SA AKIN NA DALAWANG MUNTING BAGAY. SIMPLE LANG SILA TIGNAN, PERO ANG GANDA NG MENSAHENG DALA NILA.',
    cta: 'Open our little story',
  }),

  chapter03: Object.freeze({
    eyebrow: 'CHAPTER II · 12:02 AM',
    title: 'The Midnight Memory',
    timestamp: '12:02 AM · DECEMBER 25',
    messages: Object.freeze([
      { id: 'm1', time: '12:02 AM', text: '“Tig isa raw tayo.”' },
      { id: 'm2', time: '12:02 AM', text: '“Couple e.”' },
      { id: 'm3', time: '12:02 AM', text: '“Kulit.”' },
    ]),
    chicoReaction: {
      time: '12:02 AM',
      label: 'Chico, seconds later',
      text: '“THANKKKKK YOUUU TITAAA BETHHHH”',
    },
    photos: Object.freeze([
      {
        id: 'candid-1',
        asset: ASSETS.originalPhoto1,
        caption: 'The first glimpse — still inside their clear protective sleeves.',
        tag: 'Original photo · 01',
      },
      {
        id: 'candid-2',
        asset: ASSETS.originalPhoto2,
        caption: 'Up close, with the corner of Tita Beth’s handwritten note peeking through.',
        tag: 'Original photo · 02',
      },
    ]),
    narration:
      'Three little messages. Two matching bracelets. And one Chico who couldn’t stop smiling.',
    transition:
      'I thought we were simply getting matching bracelets. But when I looked at the words engraved on them, I realized how beautiful their meaning was.',
  }),

  chapter04: Object.freeze({
    eyebrow: 'CHAPTER III · THE 3D UNVEILING',
    title: 'Two Matching Bracelets',
    subtitle:
      'Explore both actual bracelets in interactive 3D — drag to rotate 360°, pinch to zoom, or tap Engraving Close-Up to read each Scripture clearly.',
    bracelets: Object.freeze([
      {
        id: 'matthew',
        owner: 'CHICOOOO',
        label: 'Chico’s Bracelet',
        modelUrl: '/models/matthew-19-26.glb',
        revealStyle: 'rotate-to-closeup',
        verse: 'With God all things are possible.',
        reference: 'Matthew 19:26',
        personalMessage:
          'ITO POO YUNG BRACELET NA MAPUPUNTA SA CHICOOOO MO, ASAWAAAA KOOOO. ISANG MUNTING PAALALA NA ANG AKING PAG-ASA AT PAGTITIWALA AY NASA PANGINOON.',
        craftShort: 'Black adjustable band · Engraved cross & Matthew 19:26',
        craftNote: 'Black adjustable band · Curved engraved centerpiece plate · Cross emblem · Brushed metallic accents',
        frontAsset: ASSETS.matthewFront,
        angleAsset: ASSETS.matthewAngle,
      },
      {
        id: 'philippians',
        owner: 'CHICAAAA',
        label: 'Chica’s Bracelet',
        modelUrl: '/models/philippians-4-13.glb',
        revealStyle: 'champagne-emerge',
        verse: 'I can do all things through Christ who strengthens me.',
        reference: 'Philippians 4:13',
        personalMessage:
          'AT ITO NAMAN POO YUNG BRACELET NG MAGANDA KONG ASAWAAAAAAA. SA BAWAT PAGSUOT MO NITO, NAWA’Y MAALALA MO NA SA PANGINOONG HESUKRISTO NAGMUMULA ANG TUNAY NA KALAKASAN.',
        craftShort: 'Black adjustable band · Engraved cross & Philippians 4:13',
        craftNote: 'Black adjustable band · Curved engraved centerpiece plate · Cross emblem · Brushed metallic accents',
        frontAsset: ASSETS.philippiansFront,
        angleAsset: ASSETS.philippiansAngle,
      },
    ]),
  }),

  chapter05: Object.freeze({
    eyebrow: 'CHAPTER IV · CHICO’S SCRIPTURE',
    braceletLabel: 'CHICOOOO · Matthew 19:26',
    verse: 'With God all things are possible.',
    reference: 'Matthew 19:26',
    asset: ASSETS.matthewFront,
    contextNote:
      'In Matthew 19:26, Jesus speaks these words after His disciples ask who can be saved. The verse anchors our hope in God’s power to accomplish what human strength never could — not as a guarantee of every personal wish, but as a quiet invitation to trust Him above our own limits.',
    paragraphs: Object.freeze([
      'ASAWAAAA KOOOO, THIS VERSE REMINDS ME THAT OUR HOPE DOES NOT REST SOLELY ON OUR OWN ABILITIES.',
      'MAY MGA BAGAY SA BUHAY NA HINDI NATIN KAYANG SOLUSYUNAN SA SARILI NATING LAKAS. MAY MGA PANAHONG KAILANGAN NATING MAGHINTAY, MANALANGIN, AT MAGTIWALA SA PANGINOON.',
      'GUSTO KO POO NA HABANG BINUBUO NATIN ANG FUTURE NATIN, PALAGI NATING MAALALA KUNG SINO ANG DAPAT NATING PAGTIWALAAN.',
    ]),
  }),

  chapter06: Object.freeze({
    eyebrow: 'CHAPTER V · CHICA’S SCRIPTURE',
    braceletLabel: 'CHICAAAA · Philippians 4:13',
    verse: 'I can do all things through Christ who strengthens me.',
    reference: 'Philippians 4:13',
    asset: ASSETS.philippiansFront,
    contextNote:
      'Read alongside Philippians 4:11–12, Paul writes these words about learning contentment and endurance through every changing circumstance — in plenty and in need. It is not a boast of limitless achievement, but a grateful witness that Christ supplies the strength to remain steady.',
    paragraphs: Object.freeze([
      'MY LOVE, THIS VERSE REMINDS ME THAT TRUE STRENGTH COMES FROM CHRIST.',
      'SA MGA ARAW NA MASAYA TAYO, SA MGA ARAW NA PAGOD TAYO, AT SA MGA PANAHONG MARAMI TAYONG INIISIP, NAWA’Y SA PANGINOON TAYO PALAGING HUMUGOT NG LAKAS.',
      'GUSTO KONG MATUTUHAN NATING MAGING MATATAG, MAPAGPASALAMAT, AT MAPAGPASENSYA SA BAWAT SEASON NG BUHAY NATIN.',
    ]),
  }),

  chapter07: Object.freeze({
    eyebrow: 'CHAPTER VI · THE CINEMATIC UNION',
    headline: 'Two bracelets. Two Scriptures. One faithful God.',
    supporting:
      'YOUR BRACELET REMINDS YOU OF THE STRENGTH WE RECEIVE THROUGH CHRIST. MINE REMINDS ME OF WHAT GOD ALONE CAN ACCOMPLISH. TOGETHER, THEY REMIND US WHERE OUR HOPE BELONGS.',
    poeticLine:
      'Two different verses, carried on two different wrists, reminding two hearts to place their faith in the same God.',
    symbolicNote:
      'These bracelets hold no power of their own. Their beauty is deeply symbolic — gentle, everyday reminders of God’s Word wherever our hands carry us.',
    closing: 'God at the center. Faith in our hearts. Love in our actions.',
    editorialPhoto: ASSETS.bothWoodEditorial,
    editorialCaption: 'Resting side by side — the very keepsakes that inspired tonight’s 11:11.',
  }),

  chapter08: Object.freeze({
    eyebrow: 'CHAPTER VII · TWO KEEPSAKES',
    headline: 'Your name close to my heart. His Word close at hand.',
    leftItem: Object.freeze({
      label: 'Before tonight',
      title: 'Our Matching Necklaces',
      phrase: 'Your name close to my heart.',
      note: 'A quiet sign of our affection — carrying each other’s names where every heartbeat begins.',
    }),
    rightItem: Object.freeze({
      label: 'Beginning tonight',
      title: 'Our Matching Bracelets',
      phrase: 'His Word close at hand.',
      note: 'A quiet sign of our faith — carrying Scripture reminders wherever our days take us.',
    }),
    paragraphs: Object.freeze([
      'BEFORE THESE BRACELETS, MAYROON NA TAYONG MGA NECKLACE NA MAY PANGALAN NG ISA’T ISA.',
      'DALA-DALA NATIN ANG PANGALAN NG ISA’T ISA MALAPIT SA ATING MGA PUSO.',
      'AT NGAYON, MAYROON NAMAN TAYONG MGA BRACELET NA MAGPAPAALALA SA ATIN NG SALITA NG PANGINOON SA BAWAT PAGTINGIN NATIN SA ATING MGA KAMAY.',
    ]),
  }),

  chapter09: Object.freeze({
    eyebrow: 'CHAPTER VIII · GRATITUDE',
    title: 'A little gift with a beautiful meaning.',
    greeting: 'Dear Tita Beth,',
    paragraphs: Object.freeze([
      'THANK YOU SO MUCH POO, TITA BETTTHHHH!',
      'NAPAKASIMPLE MANG TIGNAN NG MGA BRACELET, SOBRANG NAAPPRECIATE KO POO ANG PAG-ALALA NINYO SA AMING DALAWA.',
      'THESE ARE LITTLE KEEPSAKES THAT WILL CARRY A BEAUTIFUL MEMORY AND REMIND US OF GOD’S WORD.',
      'GOD BLESS YOU POO!',
    ]),
    signoff: 'With sincere gratitude,',
    signature: 'Chico',
    footnote: 'Tucked beside that little handwritten note from midnight.',
  }),

  chapter10: Object.freeze({
    eyebrow: 'CHAPTER IX · THE FUTURE I PRAY FOR',
    title: 'A quiet life built with patience and prayer.',
    lead:
      'Every ordinary moment we pray for feels gentler when God is at the center of our home.',
    editorialBlocks: Object.freeze([
      {
        id: 'night-prayer',
        number: '01',
        asset: ASSETS.futurePrayerLamp,
        themes: Object.freeze([
          {
            title: 'Praying together before sleeping',
            caption:
              'Setting our matching bracelets side by side on the bedside table, ending every evening in gratitude instead of distance.',
          },
          {
            title: 'Supporting each other through life’s difficulties',
            caption:
              'Listening with patience, speaking with gentleness, and turning to the Lord together when the days grow heavy.',
          },
        ]),
      },
      {
        id: 'worship-hands',
        number: '02',
        asset: ASSETS.bothWoodEditorial,
        isBraceletFeature: true,
        themes: Object.freeze([
          {
            title: 'Holding hands while wearing our matching bracelets',
            caption:
              'Walking side by side — not only remembering each other, but remembering Whose Word guides our steps.',
          },
          {
            title: 'Worshipping God together',
            caption:
              'Singing side by side, listening to Scripture, and sharing testimonies of His faithfulness as we grow.',
          },
        ]),
      },
      {
        id: 'home-morning',
        number: '03',
        asset: ASSETS.futureHomeMorning,
        themes: Object.freeze([
          {
            title: 'Building a peaceful family and home',
            caption:
              'Warm coffee on quiet mornings, honest conversation around one table, and a home anchored in grace and kindness.',
          },
        ]),
      },
      {
        id: 'growing-old',
        number: '04',
        asset: ASSETS.futureHandsDusk,
        themes: Object.freeze([
          {
            title: 'Growing old together under God’s guidance',
            caption:
              'Choosing each other through every season with humility, gratitude, and steady faith.',
          },
        ]),
      },
    ]),
    photoNote: 'Symbolic editorial imagery reflecting the future we pray for.',
    sleepCallEyebrow: 'FROM OUR NIGHTLY CALLS',
    sleepCallParagraphs: Object.freeze([
      'NGAYON, MADALAS SA CALL MUNA TAYONG MAGKASAMANG NATUTULOG.',
      'SOMEDAY, IPINAPANALANGIN KO YUNG DARATING ANG PANAHON NA HINDI NA NATIN KAILANGANG MAGKAWALAY SA BAWAT PAGTATAPOS NG ARAW.',
      'MAGKATABI TAYONG MANANALANGIN, MAGKAHALIK ANG MGA KAMAY NATIN, AT SABAY NA MAGPAPASALAMAT SA PANGINOON.',
    ]),
  }),

  chapter11: Object.freeze({
    eyebrow: 'CHAPTER X · THE FINAL 11:11 LOVE LETTER',
    header: '11:11 PM — BOUND TOGETHER BY FAITH',
    salutation: 'ASAWAAAAAAA KOOOOOOOO!',
    paragraphs: Object.freeze([
      'KAGABI, NUNG SINABI MONG “TIG ISA RAW TAYO,” NAPANGITI MO TALAGA AKOOOOOO! WHO WOULD HAVE THOUGHT THAT TWO LITTLE BRACELETS COULD GIVE ME SOMETHING SO BEAUTIFUL TO THINK ABOUT?',
      'ANG GANDA POO NA MAYROON NA TAYONG ISA NA NAMANG MUNTING BAGAY NA PAREHO NATING MAISUSUOT.',
      'PERO HIGIT SA PAGIGING MATCHING BRACELETS NATIN, NAPAKAGANDA NG MGA SALITANG NAKAUKIT SA KANILA.',
    ]),
    verses: Object.freeze([
      'WITH GOD ALL THINGS ARE POSSIBLE.',
      'I CAN DO ALL THINGS THROUGH CHRIST WHO STRENGTHENS ME.',
    ]),
    closingParagraphs: Object.freeze([
      'I WANT THESE WORDS TO REMIND US THAT AS WE CONTINUE BUILDING OUR FUTURE TOGETHER, WE NEED GOD’S GUIDANCE, WISDOM, GRACE, AND STRENGTH.',
      'GUSTO KONG MAHALIN KITA NANG MAY PASENSYA, KABUTIHAN, KATAPATAN, PAGTITIWALA, AT PAG-UNAWA.',
      'GUSTO KONG PATULOY NA MATUTUHAN KUNG PAANO MAGING MABUTING KASAMA MO SA BUHAY.',
      'AT SANA, SA BAWAT PAGTINGIN MO SA BRACELET MO, MAALALA MO RIN NA MAY ISANG CHICOOOO NA NAGMAMAHAL SA’YO, NAG-IINGAT SA’YO, AT PATULOY KANG ISINASAMA SA KANYANG MGA PANALANGIN.',
      'SOMEDAY, I WANT TO HOLD YOUR HAND, SEE OUR MATCHING BRACELETS SIDE BY SIDE, AND THANK THE LORD FOR THE BEAUTIFUL MEMORIES WE HAVE SHARED.',
      'THANK YOU FOR BEING MY CHICAAAAAAA.',
      'THANK YOU FOR ALL THE LITTLE THINGS THAT MAKE OUR LOVE STORY BEAUTIFUL.',
      'MAY THE LORD CONTINUE TO GUIDE OUR HEARTS AS WE WALK THROUGH LIFE TOGETHER.',
      'HAPPY 11:11, MY BEAUTIFUL WOMAN, MY PRECIOUS CHICAAAAAAA!',
      'I LOVEEEEEEEE YOUUUUUUUUU SOOOOOOOOO MUCHHHHHHHHH, ASAWAAAAAAA KOOOOOOOO!',
      'MWUAAAAAAAAAAAAAAAAAAAA!',
    ]),
    signoff: 'Forever with love,',
    signature: 'Your Chico',
  }),

  chapter12: Object.freeze({
    eyebrow: 'CHICOOOO & CHICAAAA · 11:11',
    title: 'Bound Together by Faith',
    subtitle: '“Two bracelets. Two hearts. One faithful God.”',
    declaration: 'I LOVE YOU, CHICAAAA.',
    signature: 'Chico',
    actions: Object.freeze({
      rereadLetter: 'Read the love letter again',
      revisitBracelets: 'Revisit the bracelet reveal',
      returnStart: 'Return to the beginning',
    }),
  }),
});
