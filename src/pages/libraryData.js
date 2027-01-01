// Each book holds one kind of keepsake, so the shelf reads like a real library:
// letters with letters, memories with memories, promises with promises.
// `time` is the oras the keepsake was sent at; it is shown as a small stamp, not as part of the title.
// Pages inside each book stay in the order they were made.
export const LIB = [
  { id: 'liham', no: '01', title: 'LIHAM', lines: ['LIHAM'], ts: 0.22, sub: "MGA SULAT AT KANTA PARA SA'YO", theme: 'ink', h: 196, pages: [
    { title: 'Para sa Chica Ko', blurb: 'Isang sulat na walang occasion. Gusto lang kitang sabihan ulit, kasama ang Long Drive sa background.', href: '/second', made: '2026-10-17', stamp: 'OKT 17', img: '/menu/img/second.jpg', iw: 600, ih: 600 },
    { title: 'Kwento Natin', blurb: 'Isang munting liham, mga litrato natin, at playlist ng mga kanta, para sa bawat pahina ng atin.', href: '/third', made: '2026-11-05', stamp: 'NOV 5', img: '/menu/img/binondo.jpg', iw: 480, ih: 640, frame: true, photo: 'binondo' },
    { title: 'Kanta Para kay Chicaaa', time: '12:12', blurb: "Isang kanta mula sa puso at munting sulat para sa babaeng mahal ko. Para sa'yo, Chicaaa ko.", href: '/ilychicaaa', made: '2026-11-24', stamp: 'NOV 24', img: '/menu/img/oras-1212.png', iw: 679, ih: 416 },
    { title: 'The Letters I Never Put Away', time: '11:11', blurb: 'MGA SULAT MO, MUNTING PAALALA NG PAGMAMAHAL. BUKSAN, BALIKTARIN, AT IPIN SA ATING CORKBOARD — HANGGANG SA SARILI NATING MEMORY WALL.', href: '/letters', made: '2026-11-29', stamp: 'NOV 29', img: '/assets/letters/letters_pinned.jpg', iw: 2560, ih: 1920 },
    { title: 'Sa Lahat ng Bukas, Ikaw', time: '11:11', blurb: 'ISANG PLAKA NA PARA LAMANG SA’YO. BUKSAN ANG SLEEVE, ILAGAY ANG RECORD, AT BASAHIN ANG LIHAM NG CHICOOO MO. CHICO RECORDS · ACOUSTIC SESSIONS VOL. 01.', href: '/plaka', made: '2026-12-07', stamp: 'DEC 7', img: '/menu/img/plaka.svg', iw: 1200, ih: 900 },
    { title: "Naka-Reserve Sa'yo.", time: '11:11', blurb: 'DALAWANG UPUAN, MGA SALITANG BINALIKAN, AT ISANG LIHAM. HINDI LANG SA SINEHAN.', href: '/naka-reserve-sayo', made: '2026-12-19', stamp: 'DEC 19', img: '/menu/img/naka-reserve-sayo.svg', iw: 1200, ih: 900 },
  ] },
  { id: 'alaala', no: '02', title: 'ALAALA', lines: ['ALAALA'], ts: 0.19, sub: 'MGA ARAW NA BINABALIK-BALIKAN KO', theme: 'oxblood', h: 206, pages: [
    { title: 'Ang Kwintas Natin', time: '11:11', blurb: 'PANGALAN KO, MALAPIT SA PUSO MO. PANGALAN MO, MALAPIT SA AKIN. ANG KWENTO NG DALAWANG MONOGRAM, MGA LITRATO, AT ISANG LIHAM PARA SA CHICAAAA KO.', href: '/kwintas', made: '2026-11-28', stamp: 'NOV 28', img: '/menu/img/kwintas.svg', iw: 1200, ih: 900 },
    { title: 'Two Tickets, One Love Story', time: '11:11', blurb: 'DALAWANG TICKET, MAGKATABING UPUAN, AT ISANG PUSONG PINAGHANDAAN KANG MAKASAMA. BALIKAN ANG KWENTO NG MOVIE DATE NATIN.', href: '/tickets', made: '2026-11-30', stamp: 'NOV 30', img: '/menu/img/tickets.svg', iw: 1200, ih: 900 },
    { title: 'Our Love Beyond the Frames', time: '11:11', blurb: 'FOUR FRAMES, A LIFETIME BEYOND THEM. BALIKAN ANG PHOTOBOOTH NATIN NOONG OCTOBER 29, BAGO AT PAGKATAPOS NG GREENWICH, AT LAHAT NG TAONG DARATING.', href: '/photobooth', made: '2026-12-01', stamp: 'DEC 1', img: '/menu/img/photobooth.svg', iw: 1200, ih: 900 },
    { title: 'Four Months, A Thousand Little Things', time: '12:12', blurb: 'APAT NA BUWAN, MGA SALITA MO, MGA ARAW NATIN, AT MGA MUNTING BAGAY NA NAGING ATIN. HAPPY FOURTH MONTHSARY, CHICAAAA KO.', href: '/four-months', made: '2026-12-06', stamp: 'DEC 6', img: '/menu/img/fourth-monthsary.svg', iw: 1200, ih: 900 },
    { title: 'Lutong May Pagmamahal', time: '11:11', blurb: 'THE FELIPE FAMILY RECIPE BOOK. MUSUBI NI CHICA, MGA LUTO NI TITA BETH, AT MGA RECIPE AT ALAALANG PUPUNUIN NATING MAGKASAMA.', href: '/lutong-pagmamahal', made: '2026-12-11', stamp: 'DEC 11', img: '/menu/img/lutong-pagmamahal.svg', iw: 1200, ih: 900 },
    { title: 'KABISADO', time: '11:11', blurb: 'SA MARAMING DETALYE NG BUHAY KO, MAY BAHAGI MO. PITONG EKSENA NG MGA MUNTING ALAALA AT ISANG LIHAM PARA SA AKING JERSEY ANNE.', href: '/kabisado', made: '2026-12-12', stamp: 'DEC 12', img: '/menu/img/kabisado.svg', iw: 1200, ih: 900 },
  ] },
  { id: 'petsa', no: '03', title: 'PETSA', lines: ['PETSA'], ts: 0.22, sub: 'MGA ALBUM NG BAWAT DATE NATIN', theme: 'char', h: 214, pages: [
    { title: 'Agosto 6', blurb: 'Ang unang date natin — anniversary natin. 15 litrato.', href: '/menu/petsa?d=0', made: '2026-08-06', stamp: 'AGO 6', img: '/assets/photos/photo_1@08-08-2026_14-13-20_thumb.jpg', iw: 400, ih: 533 },
    { title: 'Agosto 13', blurb: '21 litrato.', href: '/menu/petsa?d=1', made: '2026-08-13', stamp: 'AGO 13', img: '/assets/photos/photo_164@13-08-2026_19-53-17_thumb.jpg', iw: 400, ih: 533 },
    { title: 'Setyembre 4', blurb: 'Late birthday celebration mo. 19 litrato at 3 video.', href: '/menu/petsa?d=2', made: '2026-09-04', stamp: 'SET 4', img: '/assets/photos/photo_187@05-09-2026_04-00-05_thumb.jpg', iw: 400, ih: 533 },
    { title: 'Setyembre 11', blurb: 'Late monthsary at mga regalo. 69 litrato.', href: '/menu/petsa?d=3', made: '2026-09-11', stamp: 'SET 11', img: '/assets/photos/photo_206@11-09-2026_22-29-43_thumb.jpg', iw: 400, ih: 533 },
    { title: 'Setyembre 22', blurb: '10 litrato.', href: '/menu/petsa?d=4', made: '2026-09-22', stamp: 'SET 22', img: '/menu/img/sept22-cover.jpg', iw: 400, ih: 533 },
    { title: 'Oktubre 1', blurb: 'Capybara lamp day. 17 litrato.', href: '/menu/petsa?d=5', made: '2026-10-01', stamp: 'OKT 1', img: '/assets/photos/photo_295@05-10-2026_07-05-31_thumb.jpg', iw: 400, ih: 533 },
    { title: 'Oktubre 9', blurb: '47 litrato at video.', href: '/menu/petsa?d=6', made: '2026-10-09', stamp: 'OKT 9', img: '/assets/photos/photo_360@11-10-2026_01-43-09_thumb.jpg', iw: 400, ih: 533 },
    { title: 'Oktubre 17', blurb: '23 litrato.', href: '/menu/petsa?d=7', made: '2026-10-17', stamp: 'OKT 17', img: '/assets/photos/photo_375@18-10-2026_09-38-09_thumb.jpg', iw: 400, ih: 533 },
    { title: 'Oktubre 20', blurb: 'Yung saya na nauwi natin pareho. 14 litrato.', href: '/menu/petsa?d=8', made: '2026-10-20', stamp: 'OKT 20', img: '/assets/img/october%2020/photo_1_2026-11-05_21-28-39.jpg', iw: 400, ih: 533 },
    { title: 'Oktubre 29', blurb: 'Isa pang frame, isa pang dahilan para ngumiti. 16 litrato.', href: '/menu/petsa?d=9', made: '2026-10-29', stamp: 'OKT 29', img: '/assets/img/October%2029/photosignature_01M62YBKP2PEGJ0PZQTWSYES9X_original_1(1).jpg', iw: 400, ih: 533 },
    { title: 'Nobyembre 17', blurb: 'Binondo date natin. 33 litrato.', href: '/menu/petsa?d=10', made: '2026-11-17', stamp: 'NOB 17', img: '/assets/photos/BINONDO%20DATE%20NOV%2017/photo_425@18-11-2026_00-34-28_thumb.jpg', iw: 400, ih: 533 },
  ] },
  { id: 'pangarap', no: '04', title: 'PANGARAP', lines: ['PANGA-', 'RAP'], ts: 0.18, sub: 'MGA PANGAKO AT ANG BUKAS NATIN', theme: 'navy', h: 216, fs: 14, pages: [
    { title: 'Hiling', time: '11:11', blurb: 'Buksan ang bintana. Itupi ang isang hiling, paliparin sa gabi, at buksan ang sagot ni Chico. Para sa mga bukas natin.', href: '/hiling', made: '2026-11-26', stamp: 'NOV 26', img: '/menu/img/hiling.svg', iw: 600, ih: 450 },
    { title: 'Pangako', time: '2:22', blurb: 'KUNG MANLAMIG, PAPAINITIN. KUNG MAWALAN NG SPARK, PA-WELDING TAYO. MGA PANGAKO NATIN, SA TAMANG PANAHON NI LORD.', href: '/pangako', made: '2026-11-27', stamp: 'NOV 27', img: '/menu/img/pangako.svg', iw: 1200, ih: 900 },
    { title: 'A Lego House', time: '3:33', blurb: 'ONE LITTLE PIECE AT A TIME. MAY TAHANAN TAYONG BINUBUO, MAY MGA PANGARAP TAYONG TUTUPARIN, AT PAGMAMAHAL NA AALAGAAN.', href: '/lego-house', made: '2026-11-27', stamp: 'NOV 27', img: '/menu/img/lego-house.svg', iw: 1200, ih: 900 },
    { title: 'Biyahe Natin', time: '11:11', blurb: 'TWO HELMETS, ONE ADV 160 RS, COUNTLESS ROADS TO EXPLORE. BAWAT KILOMETRO, MAGKASAMA. MAY PAHINGA, MAY PAGKAIN, AT MAY EXTRA YAKAP.', href: '/biyahe', made: '2026-11-27', stamp: 'NOV 27', img: '/menu/img/biyahe.svg', iw: 1200, ih: 900 },
    { title: 'Para sa Atin', time: '11:11', blurb: 'ISANG MUNTING KWENTO NA PARA SA ATING DALAWA LANG. MAY PRIBADONG LIHAM NA NAKATABI RITO.', href: '/angkutob', made: '2026-12-03', stamp: 'DEC 3', img: '/menu/img/angkutob.svg', iw: 1200, ih: 900 },
    { title: 'Someday, Side by Side', time: '11:11', blurb: 'ANG KWENTO NI CHICOBARA AT CHICABARA. DALAWANG MUNTING KASAMA, ISANG PANGARAP NA MAGKATABI SA IISANG TAHANAN.', href: '/sidebyside', made: '2026-12-04', stamp: 'DEC 4', img: '/menu/img/sidebyside.svg', iw: 1200, ih: 900 },
    { title: 'Ang Unang Pahina ng Ating Tahanan', time: '11:11', blurb: 'ISANG FAMILY BIBLE PARA SA TAHANANG IPINAPANALANGIN NATING BUUIN. LIMANG SILK BOOKMARKS, MGA TALATA NG PANGINOON, AT ISANG PAHINANG SADYANG HINDI PA TAPOS.', href: '/family-bible', made: '2026-12-08', stamp: 'DEC 8', img: '/menu/img/family-bible.svg', iw: 1200, ih: 900 },
    { title: 'The Unfinished List', time: '11:11', blurb: 'MGA BAGAY NA GUSTO PA NATING MARANASAN NANG MAGKASAMA. ISANG LIVING NOTEBOOK NA PAREHO NATING PWEDENG SULATAN, DAGDAGAN, AT PUNUIN NG MGA ALAALA AT LITRATO.', href: '/unfinished-list', made: '2026-12-09', stamp: 'DEC 9', img: '/menu/img/unfinished-list.svg', iw: 1200, ih: 900 },
    { title: 'SA WAKAS', time: '11:11', blurb: 'THE DAYS WE’VE BEEN WAITING FOR. WALONG LIHAM MULA SA KINABUKASANG IPINAPANALANGIN NATIN — AT ISANG PASASALAMAT PARA SA NGAYON.', href: '/sa-wakas', made: '2026-12-10', stamp: 'DEC 10', img: '/menu/img/sa-wakas.svg', iw: 1200, ih: 900 },
    { title: 'May Ilaw Na Naghihintay Sa’yo', time: '11:11', blurb: 'ISANG GABI SA LABAS NG ATING TAHANAN SA HINAHARAP. BUKSAN ANG PINTO — MULA SA HELMETS NI CHOCO, SA KUSINA, SA TERRACE, HANGGANG SA LIHAM NI CHICO.', href: '/may-ilaw', made: '2026-12-13', stamp: 'DEC 13', img: '/menu/img/may-ilaw.svg', iw: 1200, ih: 900 },
  ] },
  { id: 'lambing', no: '05', title: 'LAMBING', lines: ['LAMBING'], ts: 0.17, sub: 'MGA MUNTING SORPRESA SA ORAS NATIN', theme: 'red', h: 204, fs: 14, pages: [
    { title: 'Mga Oras Natin', blurb: "Lahat ng 10:10, 11:11 at 5:55 na pinadala ko sa'yo, nandito na. Pumili ka ng oras, buksan mo isa-isa.", href: '/oras', made: '2026-11-16', stamp: 'NOV 16', img: '/menu/img/oras-lib.jpg', iw: 600, ih: 450 },
    { title: 'Limang Pandama', time: '5:55', blurb: 'Limang pandama, isang puso. Buksan mo isa-isa hanggang sa pang-anim.', href: '/555', made: '2026-11-16', stamp: 'NOV 16', img: '/menu/img/oras.jpg', iw: 600, ih: 450 },
    { title: 'Labindalawang Bituin', time: '12:12', blurb: '12 munting bituin, 12 sorpresa. Buksan mo bawat isa para sa nakatagong lambing ni Chico.', href: '/1212-stars', made: '2026-11-24', stamp: 'NOV 24', img: '/menu/img/oras-1212.png', iw: 679, ih: 416 },
    { title: 'Aircon', blurb: 'Isang code natin, tatlong lambing, at sulat na tinabi ko para sa ’yo. Alam mo na, asawa.', href: '/aircon', made: '2026-11-26', stamp: 'NOV 26', img: '/menu/img/aircon.jpg', iw: 600, ih: 450 },
    { title: 'Matamis', time: '10:10', blurb: 'Isang resipi para sa pinakamatamis na 10:10. Timplahin mo, ihurno mo, tapos tikman mo, asawa ko.', href: '/matamis', made: '2026-11-26', stamp: 'NOV 26', img: '/menu/img/matamis.jpg', iw: 600, ih: 450 },
    { title: 'Tabi Muna Tayo', time: '1:11', blurb: 'Isang tahimik na sandali, magkatabi, at isang malumanay na liham mula sa Chicooo mo. Para sa Chicaaa ko.', href: '/tabi', made: '2026-11-27', stamp: 'NOV 27', img: '/menu/img/tabi.svg', iw: 1200, ih: 900 },
    { title: 'Hapon Natin', time: '12:12', blurb: 'Isang picnic para sa dalawa, isang bulaklak, at liham ni Chico sa gitna ng araw. Tabi muna tayo, asawa ko.', href: '/hapon', made: '2026-11-27', stamp: 'NOV 27', img: '/menu/img/hapon.svg', iw: 1200, ih: 900 },
    { title: 'Yakap', time: '12:12', blurb: 'Isang capybara, isang puso, mga tulips, at yakap ng Chico mo. May munting sulat na para sa’yo lang.', href: '/yakap', made: '2026-11-27', stamp: 'NOV 27', img: '/menu/img/yakap.png', iw: 1200, ih: 900 },
    { title: 'TAHANAN', time: '11:11', blurb: 'TUMINGIN SA PALIGID AT PINDUTIN ANG MGA ALAALA SA APAT NA SILID. MGA LITRATO, MGA KANTA, SI CHICOBARA AT CHICABARA, AT MGA REGALONG INIINGATAN NATIN.', href: '/tahanan', made: '2026-12-06', stamp: 'DEC 6', img: '/menu/img/tahanan.svg', iw: 1200, ih: 900 },
  ] },
  { id: 'regalo', no: '06', title: 'REGALO', lines: ['REGALO'], ts: 0.19, sub: 'MGA BAGAY NA PWEDE MONG KUNIN', theme: 'paper', h: 192, fs: 14, pages: [
    { title: 'Love Voucher Book', blurb: 'Pitong voucher at isang nakatagong surprise. I-redeem mo kahit anong oras, walang expiration.', href: '/vouchers', made: '2026-11-16', stamp: 'NOV 16', img: '/menu/img/regalo.jpg', iw: 600, ih: 450 },
    { title: "Chicaaaa's Little Garden", blurb: 'Isang munting hardin sa loob ng globe — para sa asawa kong mahal ko.', href: '/regalo/garden', made: '2026-11-25', stamp: 'NOV 25', img: '/menu/img/garden.png', iw: 600, ih: 600 },
    { title: 'Beautiful Moments', blurb: 'The woman who turned little moments into beautiful memories.', href: '/regalo/moments', made: '2026-11-25', stamp: 'NOV 25', img: '/menu/img/moments.png', iw: 600, ih: 600 },
    { title: 'Unlimited Love Card', blurb: 'Isang card at isang voucher — unlimited love mula kay Chicooo mo.', href: '/regalo/chicaaa', made: '2026-11-25', stamp: 'NOV 25', img: '/menu/img/chicaaa-card.png', iw: 600, ih: 600 },
    { title: 'Avocadoria · Ang Lasa ng Pag-alala', time: '11:11', blurb: 'ISANG LATA NG CHEESECAKE, APAT NA SURPRISE DELIVERY, AT ISANG MUNTING TRADISYON NA NAGSIMULA SA ABOKADO AT GATAS. ANG DATING LAMAN AY DESSERT, NGAYON AY MGA ALAALA NATIN.', href: '/avocadoria', made: '2026-12-02', stamp: 'DEC 2', img: '/menu/img/avocadoria.svg', iw: 1200, ih: 900 },
    { title: 'THE FLOWERS THAT NEVER WILT', time: '11:11', blurb: 'YUNG CROCHET FLOWERS NA GALING SA’YO. LIMANG MUNTING PASASALAMAT AT ISANG LIHAM PARA SA BABAENG NAGMAMAHAL SA AKIN.', href: '/gantsilyo', made: '2026-12-05', stamp: 'DEC 5', img: '/menu/img/gantsilyo.svg', iw: 1200, ih: 900 },
    { title: 'Alagang Chicooo', time: '11:11', blurb: 'LITTLE PACKAGES, ENDLESS LOVE. WALONG MUNTING PADALA AT ALAALA NG PAG-AALAGA — AT ISANG SARADONG PARCEL NA SABAY NATING BUBUKSAN SA TAMANG ORAS.', href: '/care-package', made: '2026-12-14', stamp: 'DEC 14', img: '/menu/img/care-package.svg', iw: 1200, ih: 900 },
    { title: 'Musubi — I Miss Youuu Bibi!!!', time: '11:11', blurb: 'FROM YOUR HANDS, TO MINE, TO OUR FUTURE KITCHEN. MULA SA MUSUBI NA GINAWA MO NOONG DECEMBER 11, HANGGANG SA RECIPE MO, AT SA UNANG MUSUBI NA NAGAWA NG CHICOOO MO.', href: '/musubi', made: '2026-12-15', stamp: 'DEC 15', img: '/menu/img/musubi.svg', iw: 1200, ih: 900 },
    { title: 'Dito Lang Ako', time: '11:11', blurb: 'MAY LUGAR KA PALAGI SA TABI KO. ISANG TAHIMIK NA ROOM, LABING-ISANG SULAT, PANALANGIN, AT ISANG PANGAKONG PATULOY NA MATUTUTONG MAKINIG SA’YO.', href: '/dito-lang-ako', made: '2026-12-16', stamp: 'DEC 16', img: '/menu/img/dito-lang-ako.svg', iw: 1200, ih: 900 },
    { title: 'Avengers: Doomsday — Movie Date Natin', time: '12:12', blurb: 'ISANG MOVIE DATE INVITATION PARA SA AVENGERS: DOOMSDAY SA SM CINEMA. IKAW ANG PIPILI NG BRANCH, PETSA, ORAS, AT MAGKATABING UPUAN NATIN, ASAWAAAA KO.', href: '/doomsday-date', made: '2026-12-17', stamp: 'DEC 17', img: '/menu/img/doomsday-date.svg', iw: 1200, ih: 900 },
    { title: 'Pahinga Muna', time: '11:11', blurb: 'ISANG MUNTING PAHINGA PARA SA’YO. ISANG TAHIMIK NA SULAT AT PANALANGIN — WALANG KAILANGANG TAPUSIN NGAYONG GABI.', href: '/pahinga-muna', made: '2026-12-17', stamp: 'DEC 17', img: '/menu/img/pahinga-muna.svg', iw: 1200, ih: 900 },
    { title: 'Maling Caption, Tamang Tao', time: '11:11', blurb: "MAY MALI POOO SA MGA PICTURE KANINA, ASAWAAAA. PAKITULUNGAN NGA PO YUNG CHICOOO MO — MULA SA MANSANAS AT SAGING HANGGANG SA 11:11 LETTER PARA SA'YO.", href: '/maling-caption', made: '2026-12-18', stamp: 'DEC 18', img: '/menu/img/maling-caption.svg', iw: 1200, ih: 900 },
    { title: 'Ang Ukay-Ukay ni Chico', time: '11:11', blurb: 'IKAW ANG OFFICIAL STYLIST NG CHICOOO MO NGAYONG GABI. PILI KA NG DAMIT SA FITTING ROOM NATIN — TAPOS MAY MUNTING SURPRISE SA POCKET KO.', href: '/ukay-ukay', made: '2026-12-20', stamp: 'DEC 20', img: '/menu/img/ukay-ukay.svg', iw: 1200, ih: 900 },
    { title: 'The Doomsday Clock', time: '11:11', blurb: 'MULA SA BABAWI TAYO NEXT TIME HANGGANG SA DALAWANG UPUAN. DALAWANG ORASAN, ANIM NA YUGTO, AT ISANG ARAW NA SABAY NATING INAABANGAN.', href: '/doomsday-clock', made: '2026-12-21', stamp: 'DEC 21', img: '/menu/img/doomsday-clock.svg', iw: 1200, ih: 900 },
    { title: 'The Doomsday Secret', time: '11:11', blurb: 'ISANG MUNTING SURPRISE NA MAY SARILING ORAS. MABUBUKSAN SA DECEMBER 23, 2:00 PM PHT — SECRET MUNA KUNG ANO ANG NASA LOOB.', href: '/doomsday-secret', made: '2026-12-22', stamp: 'DEC 22', img: '/menu/img/doomsday-secret.svg', iw: 1200, ih: 900 },
    { title: 'Worth Waiting For', time: '11:11', blurb: 'SOME THINGS ARE WORTH WAITING FOR. MAY MUNTING INIHANDA AKO PARA SA’YO — MABUBUKSAN SA 11:11 PM PHT.', href: '/bound-together', made: '2026-12-25', stamp: 'DEC 25', img: '/menu/img/bound-together.svg', iw: 1200, ih: 900 },
    { title: 'The Little Things I Keep', time: '11:11', blurb: 'A LITTLE PIECE OF YOU, WHEREVER I GO. ISANG DIGITAL SCRAPBOOK NG MGA MUNTING ALAALA, MGA DALA SA BIYAHE, AT ISANG PANGARAP NA TAHANAN.', href: '/little-things', made: '2026-12-27', stamp: 'DEC 27', img: '/menu/img/little-things.svg', iw: 1200, ih: 900 },
    { title: 'My Last 11:11, My First 12:00', time: '11:11', blurb: 'FROM 2026 TO 2027, WITH YOU. SAMPUNG YUGTO MULA SA HULING 11:11 HANGGANG SA UNANG UMAGA NG 2027 — MGA ALAALA, MGA LIHAM, COUNTDOWN, AT PANALANGIN PARA SA ATIN.', href: '/new-year-2027', made: '2026-12-31', stamp: 'DEC 31', img: '/menu/img/new-year-2027.svg', iw: 1200, ih: 900 },
    { title: 'A Little Home for Us', time: '11:11', blurb: 'A LITTLE DREAM, PATIENTLY GROWING TOWARD. TWO ROOMS TODAY, FOUR IMAGINED SPACES, A PRAYER, AND TONIGHT’S LETTER — JANUARY 1, 2027.', href: '/our-little-home', made: '2027-01-01', stamp: 'JAN 1', img: '/menu/img/our-little-home.svg', iw: 1200, ih: 900 },
  ] },
];

// A real book is as thick as its pages: the spine width follows the page count.
LIB.forEach(b => { b.w = Math.round(40 + b.pages.length * 2.6); });

export const SHELVES = [
  ['liham', 'alaala', 'petsa', 'thin', 'lean', 'frame'],
  ['pangarap', 'lambing', 'regalo', 'stack', 'thin-b', 'slot', 'minical'],
];

export const LIB_BY_ID = {};
LIB.forEach(b => { LIB_BY_ID[b.id] = b; });

// Old shelf (before the books were sorted by content). Kept so saved links like
// `/#sulat-3` or `/?book=oras` still land on the same keepsake.
const LEGACY_BOOKS = {
  sulat: ['/second', '/third', '/kwintas', '/letters'],
  oras: ['/oras', '/555', '/ilychicaaa', '/1212-stars', '/tabi', '/hapon', '/pangako', '/lego-house', '/biyahe', '/tickets', '/photobooth'],
};
const LEGACY_HOME = { sulat: 'liham', oras: 'lambing' };

/** Where a keepsake lives on the shelf: { book, page } with page counted from 1. */
export function findInLibrary(href) {
  for (const b of LIB) {
    const i = b.pages.findIndex(p => p.href === href);
    if (i >= 0) return { book: b, page: i + 1 };
  }
  return null;
}

/** Link from a keepsake back to its own page in the library. */
export function libraryHref(href) {
  const at = findInLibrary(href);
  return at ? '/?book=' + at.book.id + '&p=' + at.page : '/';
}

/** Resolve a book id + page number (current or legacy) to a book on today's shelf. page 0 = table of contents. */
export function resolveLibraryTarget(id, page) {
  const n = Number.isFinite(page) && page > 0 ? Math.floor(page) : 0;
  if (LIB_BY_ID[id]) return { id, page: Math.min(n, LIB_BY_ID[id].pages.length) };
  if (LEGACY_BOOKS[id]) {
    const href = n ? LEGACY_BOOKS[id][n - 1] : null;
    const at = href && findInLibrary(href);
    if (at) return { id: at.book.id, page: at.page };
    return { id: LEGACY_HOME[id], page: 0 };
  }
  return null;
}

export const PHOTOS = {
  binondo: {
    title: 'LITRATO NATIN',
    src: '/menu/img/binondo.jpg',
    srcset: '/menu/img/binondo.jpg 480w, /menu/img/binondo-lg.jpg 900w',
    alt: 'Selfie nina Chico at Chica sa Binondo',
    line: "Ang simula ng pagbalik sa 'yo.",
    meta: 'BINONDO · MAYO 7, 2025',
  },
};

export const MONTHS = ['ENERO', 'PEBRERO', 'MARSO', 'ABRIL', 'MAYO', 'HUNYO', 'HULYO', 'AGOSTO', 'SETYEMBRE', 'OKTUBRE', 'NOBYEMBRE', 'DISYEMBRE'];
export const DAYS = ['LINGGO', 'LUNES', 'MARTES', 'MIYERKULES', 'HUWEBES', 'BIYERNES', 'SABADO'];

export const PETSA_DATES = (() => {
  const book = LIB.find(b => b.id === 'petsa');
  if (!book) return [];
  return book.pages.map(p => {
    const d = +(p.href.split('d=')[1]);
    const blurb = p.blurb.replace(/\.?\s*\d+\s+litrato.*$/i, '').trim();
    return { iso: p.made, d, label: p.title.toUpperCase(), blurb };
  });
})();

export const PETSA_MAP = {};
PETSA_DATES.forEach(p => { PETSA_MAP[p.iso] = p; });

export const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
export const ARROW_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
export const HEART_D = 'M20 11 C17 4 6 3 4.5 13 C3.5 21 12 27 20.5 33.5 C29 27 37.5 21 35.5 12.5 C34 3.5 23 4 20 11.5 C19.5 13 18.8 14.5 18 16';

export const SERVER = '/date/api/dates';
export const MEMORY = '/date/api/memory';
export const PHOTO_API = '/date/api/photo';
export const CALAPI = '/date/api/cal';
export const PLACES_API = '/date/api/places';
export const SEND_API = '/date/api/send';
export const DKEY = 'chica.dates.v1';
export const SKEY = 'chica.dates.srv';
