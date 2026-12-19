export const SHOWTIME = '2026-12-23T14:45:00+08:00';
// firebaseMediaPlugin resolves this path during dev/build without shipping the media catalog.
export const MUSIC_SRC = '/second/assets/long-drive.mp3';
export const BOOKING = {
  movie: 'Avengers: Doomsday',
  date: 'Wednesday · December 23, 2026',
  time: '2:45 PM · Philippine time',
  venue: 'SM City Marikina',
  cinema: 'Cinema 4',
  seats: ['G1', 'G2'],
  details: ['Two tickets secured', 'Popcorn with drinks', 'Two classic cheeseburgers', 'Calendar accepted by both'],
};

export const LETTER_PARAGRAPHS = [
  'ASAWAAAA KOOOO, NUNG SINABI KONG BABAWI TAYO NEXT TIME, HINDI KO NAMAN ALAM KUNG KAILAN YUNG NEXT TIME NA YUN.',
  'PERO NGAYON, ANG SAYA KONG MAY PANIBAGO NA NAMAN TAYONG ARAW NA INAABANGAN.',
  'AT KAHIT MAGBAGO MAN ULIT ANG MGA PLANO NATIN, MAY HINDI MAGBABAGO DOON, MAHAL KO.',
  'IKAW PA RIN YUNG GUSTO KONG MAKATABI.',
  'HINDI LANG SA SINEHAN, KUNDI SA MARAMI PANG YUGTO NG BUHAY KO.',
  'HAPPY 11:11, MY CHICAAAA. ❤️',
];

export const SCENES = [
  {
    id: 'intro', date: 'December 19, 2026 · 11:11 PM', eyebrow: 'A private little screening',
    title: "Naka-Reserve Sa'yo.", messages: [],
    narration: ["MAY DALAWANG UPUAN POOO AKONG GUSTONG IPAALALA SA'YO, ASAWAAAA."],
    action: 'PUMASOK TAYO',
  },
  {
    id: 'september-10', date: 'September 10, 2026', eyebrow: '01 · The excitement',
    title: 'Magkatabi tayo. As in.',
    messages: [
      { speaker: 'CHICOOO', time: '5:46 PM', text: 'CHHICAAA HHSHSHSHS OKAY NA MAY TICKETS NA TAYOOO MWUAAAAAAA' },
      { speaker: 'CHICOOO', time: '5:53 PM', text: 'THIS TIME MAG KATABI TAYOO AS IN' },
      { speaker: 'CHICAAAA', time: '5:53 PM', text: 'WAAAAAAH? 🥹' },
      { speaker: 'CHICOOO', time: '5:55 PM', text: 'CHICAA MAY GMAIL KA PO? PARA MAITAG PO KITA SA CALENDAR SHSHSHHS' },
      { speaker: 'CHICAAAA', time: '5:59 PM', text: 'RECEIVED. ♥️♥️♥️' },
    ],
    narration: [
      'ASAWAAAA KOOOO, NAALALA MO PA BA YUNG SEPTEMBER 10? ANG EXCITED KO NUN NA MAKATABI KA ULIT SA SINEHAN. MAY TICKETS, POPCORN, SOFT DRINK, AT BLANKET PAAAA!',
      'TAPOS NAGHINGI PA AKO NG GMAIL MO PARA MAILAGAY NATIN YUNG DATE SA CALENDAR. HSHSHSHHSSH! ANG CUTE LANG BALIKAN NITO, MAHAL KO.',
    ], action: 'ITULOY NATIN',
  },
  {
    id: 'september-25', date: 'September 25, 2026', eyebrow: '02 · The reservation that remained',
    title: "Naka-reserve pa rin sa'yo.",
    messages: [
      { speaker: 'CHICOOO', time: '8:18 AM', text: 'WALA AKONG PAUUPUIN DOON KUNDI IKAW LANG 🥺' },
      { speaker: 'CHICOOO', time: '8:19 AM', text: 'NAKA RESERVE SAYOO IYUN MY LOVEEE 🥺' },
      { speaker: 'CHICOOO', time: '8:28 AM', text: 'BABAWI TAYO NEXT TIME' },
    ],
    narration: [
      'MAY MGA ARAW TALAGA NA HINDI NASUSUNOD YUNG MGA PLANO NATIN, MAHAL KO. AT OKAY LANG YUN.',
      'HINDI KAILANGANG PILITIN ANG ISANG MAGANDANG MOMENT PARA LANG MATUPAD YUNG NASA CALENDAR. MAY MARAMI PA TAYONG PAGKAKATAONG GUMAWA NG MGA ALAALA SA PANAHONG KOMPORTABLE TAYONG DALAWA.',
    ], action: 'MAY SUSUNOD PAAAA',
  },
  {
    id: 'november-6', date: 'November 6, 2026', eyebrow: '03 · A new movie to look forward to',
    title: "Let's gooo, asawaaaa!",
    messages: [
      { speaker: 'CHICOOO', time: '7:40 PM', text: 'ASAWAAA KOOOOOOOOOO GUSTOOO KO ULIII MAG MOVIE DATE TAYOOOO 😭' },
      { speaker: 'CHICAAAA', time: '7:43 PM', text: "AWWWWWW SIGE PO ASAWAAAAA LET'S MOVIE DATE ASAWAAA" },
      { speaker: 'CHICOOO', time: '7:44 PM', text: 'SHSHHSHSHSHSH AVENGERS DOOMSDAY SHSHHSHSHS SA DECEMBER ASAWAAAA KOOOOO 🥹' },
      { speaker: 'CHICAAAA', time: '7:44 PM', text: "LET'S GOOO ASAWAAAA MWUAAAAAA" },
    ],
    narration: [
      'KAYA PALA ANG SAYA KO KANINA HABANG PINAGPAPLANUHAN NATIN YUNG DATE NATIN, ASAWAAAA! NOONG NOVEMBER 6 PA LANG, EXCITED NA TAYONG DALAWA.',
      'AT NGAYON, MAY ARAW NA ULIT TAYONG PAREHONG INAABANGANNNN!',
    ], action: 'TINGNAN ANG MGA UPUAN NATIN',
  },
  {
    id: 'reserved', date: 'December 19, 2026', eyebrow: '04 · Two seats waiting for us',
    title: 'Officially reserved.', messages: [],
    narration: [
      'ASAWAAAA KOOOO!!! OFFICIALLY RESERVED NA POOOO YUNG DALAWANG UPUAN NATINNNN!',
      'G1 AT G2! AT THIS TIME, MAY TWO CLASSIC CHEESEBURGERS PA NA KASAMA SA POPCORN AT DRINKS NATIN. HSHSHSHHSSH!',
      "ANG CUTE LANG NUNG NAKITA KO YUNG EMAIL KANINA NA IN-ACCEPT MO NA YUNG CALENDAR INVITATION. MAY PANIBAGO NA NAMAN TAYONG ARAW NA SABAY NATING INILAAN PARA SA ISA'T ISA.",
    ], action: 'BASAHIN ANG SULAT',
  },
  {
    id: 'letter', date: '11:11 · For my Chicaaaa', eyebrow: '05 · The real reservation',
    title: 'Hindi lang sa sinehan.', messages: [], narration: [], action: 'BALIKAN NATIN',
  },
];
