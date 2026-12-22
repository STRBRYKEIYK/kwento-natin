import { BOOKING, SHOWTIME } from '../naka-reserve/content.js';

export const EVENT = Object.freeze({
  dayStart: '2026-12-23T11:00:00+08:00',
  secretUnlock: '2026-12-23T14:00:00+08:00',
  screeningStart: SHOWTIME,
  endsAt: '2026-12-23T23:59:59+08:00',
  dateLabel: 'Wednesday · December 23, 2026',
  dayTargetLabel: 'Until Wednesday · December 23 · 11:00 AM PHT',
  secretTargetLabel: 'Until Wednesday · December 23 · 2:00 PM PHT',
  showtimeLabel: '2:45 PM PHT',
  venue: BOOKING.venue, cinema: BOOKING.cinema, seats: BOOKING.seats,
  calendarHref: '/date/?open=dates&id=avengers-doomsday-2026',
  plannerHref: '/doomsday-date/', reservationHref: '/naka-reserve-sayo/', wardrobeHref: '/ukay-ukay/', secretHref: '/doomsday-secret/',
});

// Curated public-safe paraphrases derived from verified project records and the
// owner's December 19 recap. September/November dates are December recollections.
// Private family dialogue, credentials, emails, and raw chat transcripts are never shipped.
export const CHAPTERS = [
  {
    id: 'promise', number: '01', title: 'THE PROMISE', subtitle: 'Babawi Tayo Next Time',
    date: 'September 10 & 25 · binalikan noong December 19',
    body: 'Sa December 19 recap natin, binalikan ko yung unang calendar invitation noong September 10, at yung pangako noong September 25: may susunod pang pagkakataon para gumawa ng bagong alaala. Isang planong na-postpone, pero may araw pa tayong pwedeng abangan.',
    note: 'Binalikan noong December 19 — mula sa unang calendar invite hanggang sa pangakong babawi tayo.',
    href: EVENT.reservationHref, linkLabel: 'Balikan ang pangako', image: 'two-reserved-seats.webp', imageMobile: 'two-reserved-seats-mobile.webp',
  },
  {
    id: 'invitation', number: '02', title: 'THE INVITATION', subtitle: 'Our Avengers: Doomsday date',
    date: 'November 6, binalikan · December 17, invited',
    body: 'Sa parehong December 19 recap, naalala natin na November 6 pa lang, napag-uusapan na ang Doomsday. Noong December 17, naging interactive invitation na siya—may pagkakataong sabay nating piliin ang cinema, schedule, at magkatabing upuan. ASAWAAAA, MAY BAGO NA NAMAN TAYONG INAABANGANNNN!',
    note: 'Binalikan natin noong December 19 yung Doomsday plans natin mula November.',
    href: EVENT.plannerHref, linkLabel: 'Buksan ang movie-date invitation', image: 'classic-doom-concept-poster.webp',
  },
  {
    id: 'seats', number: '03', title: 'TWO SEATS, FINALLY', subtitle: 'G1 and G2',
    date: 'December 19 · tickets secured',
    body: 'Mula sa pagpili ng seats at biruan tungkol sa dulo, naging G1 at G2. Kasama ang popcorn, drinks, at dalawang classic cheeseburger—at pareho nang accepted ang calendar invitation. Ang saya nating abangan yung second cinema date natin. Noong 11:11, ipinadala ko rin ang Naka-Reserve Sa’yo.',
    href: EVENT.reservationHref, linkLabel: 'Naka-Reserve Sa’yo', image: 'two-reserved-seats.webp', imageMobile: 'two-reserved-seats-mobile.webp',
  },
  {
    id: 'green', number: '04', title: 'DOOMSDAY GREEN', subtitle: 'The matching color Chica suggested',
    date: 'December 19 · a color that became ours',
    body: 'Ikaw ang nag-suggest ng green, Chicaaa—dahil Doomsday, at dahil alam mong favorite color ko. Kaya may sariling kwento yung emerald dito. May green-and-white outfit ideas tayong pinag-usapan; kinabukasan, ipinadala ko ang Ang Ukay-Ukay ni Chico para sa mas playful na mix-and-match. HSHSHSHHSSH, MAY OFFICIAL STYLIST ANG CHICOOO!',
    note: 'Mga green outfit ideas muna, asawaaaa—excited akong makita kung anong mabubuo natin!',
    href: EVENT.wardrobeHref, linkLabel: 'Balikan ang Doomsday Green ideas', image: 'classic-metal-surface.webp',
  },
  {
    id: 'sleeps', number: '05', title: 'TWO MORE SLEEPS', subtitle: 'Our excitement after Chica spoke with Mama',
    date: 'December 21 · the spark behind tonight’s 11:11',
    body: 'Yung magandang balita natin ngayong December 21 pagkatapos makausap ni Chica si Mama ang naging dahilan kung bakit gusto kong pagsama-samahin lahat ngayong 11:11. Mas ramdam na natin na papalapit yung planong matagal nating inaabangan. May saya, pasasalamat, at pag-iingat sa bawat paghahanda. PARANG GUSTO KO NANG MATULOG NANG DALAWANG BESES PARA WEDNESDAY NAAAA! HSHSHSHHSSH!',
    note: 'Yung saya natin ngayong December 21, ginawa kong munting 11:11 para sa ating dalawa.',
    image: 'god-emperor-doom-concept-poster.webp',
  },
  {
    id: 'convergence', number: '06', title: 'THE CONVERGENCE', subtitle: 'Two people, one destination',
    date: 'December 21 · 11:11 PM · a new gift',
    body: 'Isang pangako. Isang invitation. Dalawang upuan. Isang kulay na ikaw ang pumili. Ngayong 11:11, nandito ang orasan para sa araw na sabay nating inaabangan. Excited akong makasama ka ulit, asawaaaa—at kahit maiba ang plano, ang mahalaga ay komportable at maayos tayong dalawa.',
    href: '#clocks', linkLabel: 'Balikan ang Orasan', image: 'midnight-convergence.webp', imageMobile: 'midnight-convergence-mobile.webp',
  },
];

// Original letter for this gift, not represented as an exported historical message.
export const LETTER = [
  'ASAWAAAA KOOOO!!! MULA SA BABAWI TAYO NEXT TIME, HANGGANG SA DALAWANG UPUANG NAKA-RESERVE—ANG SAYA PONG BALIKAN KUNG PAANO TAYO NAKARATING DITO.',
  'Noong December 19, binalikan ko yung September na pangako at yung November na usapan natin tungkol sa Doomsday. Ngayon, may G1 at G2, popcorn at drinks, at dalawang classic cheeseburger. HSHSHSHHSSH! Pero ang pinakaexcited ako ay yung pagkakataong makasama ka ulit.',
  'At yung green? Mas espesyal siya dahil ikaw ang nag-suggest, alam mong favorite color ko. Kahit outfit ideas pa lang, ang cute isipin na may kulay na kasama sa paghahanda nating dalawa.',
  'Yung saya at pasasalamat natin ngayong December 21 ang naging inspirasyon ng munting 11:11 na ito. Gusto kong makita mong magkakadugtong pala yung mga plano, regalo, at araw na inaabangan natin.',
  'Excited akong mahawakan ulit ang kamay mo, makatabi ka sa sinehan, at mayakap ka nang mahigpit. At kung may magbago sa plano, walang kailangang pilitin, mahal ko. Ang mahalaga ay maayos at komportable tayong dalawa.',
  'HAPPY 11:11, MY ONE AND ONLY CHICAAAAAAA! MAHAL NA MAHAL KITAAAA! MWUAAAAAAAAAAAAAA! 💚❤️',
];
