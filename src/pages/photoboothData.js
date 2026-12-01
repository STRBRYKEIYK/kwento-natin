import { mediaUrl } from '../media.js';

const batches = [
  {
    "id": "before",
    "label": "BAGO KUMAIN SA GREENWICH",
    "photos": [
      {
        "src": "/assets/photobooth/before-photo_10.jpg",
        "alt": "MAGKAYAKAP NA CHICO AT CHICA — BAGO KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/before-photo_11.jpg",
        "alt": "HALIK NI CHICO KAY CHICA — BAGO KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/before-photo_12.jpg",
        "alt": "MAGKASAMANG NAKA-SUNGLASSES AT NAKATAAS ANG MGA KAMAY — BAGO KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/before-photo_13.jpg",
        "alt": "MAGKASAMANG MAY PUTI AT ITIM NA BOW HEADBANDS — BAGO KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/before-photo_14.jpg",
        "alt": "MAGKASAMANG NAKA-COWBOY HATS — BAGO KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/before-photo_15.jpg",
        "alt": "NAKASALUDONG CHICO AT CHICA — BAGO KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/before-photo_20.jpg",
        "alt": "MAGKASAMANG MAY MAKUKULAY NA SUMBRERO — BAGO KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/before-photo_21.jpg",
        "alt": "YAKAP NINA CHICO AT CHICA HABANG MAY ASUL NA CAPS — BAGO KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      }
    ],
    "strip": {
      "src": "/assets/photobooth/before-strip.jpg",
      "alt": "ORIGINAL FOUR-ROW PHOTOBOOTH STRIP — BEFORE GREENWICH",
      "width": 1707,
      "height": 2560,
      "strip": true
    },
    "video": {
      "src": "/assets/photobooth/before.mp4",
      "poster": "/assets/photobooth/before-photo_10.jpg",
      "alt": "PHOTOBOOTH VIDEO — BEFORE GREENWICH"
    }
  },
  {
    "id": "after",
    "label": "PAGKATAPOS KUMAIN SA GREENWICH",
    "photos": [
      {
        "src": "/assets/photobooth/after-photo_1.jpg",
        "alt": "HALIK NINA CHICA AT CHICO SA ASUL NA BACKDROP — PAGKATAPOS KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/after-photo_2.jpg",
        "alt": "HALIK SA PISNGI NG NAKANGITING CHICO — PAGKATAPOS KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/after-photo_3.jpg",
        "alt": "HALIK NINA CHICO AT CHICA HABANG HAWAK NIYA ANG MUKHA NI CHICO — PAGKATAPOS KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/after-photo_4.jpg",
        "alt": "NGITI AT YAKAP NINA CHICO AT CHICA — PAGKATAPOS KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/after-photo_5.jpg",
        "alt": "CHICO AT CHICA NA MAY MAGKAPAREHONG CAPS — PAGKATAPOS KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/after-photo_6.jpg",
        "alt": "MAGKASAMANG MAY NAKAKATAWANG MGA SUMBRERO — PAGKATAPOS KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/after-photo_7.jpg",
        "alt": "CHICO AT CHICA NA MAY DINOSAUR HAT AT HELMET — PAGKATAPOS KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      },
      {
        "src": "/assets/photobooth/after-photo_8.jpg",
        "alt": "MAGKASAMANG MAY BUNNY EARS AT DILAW NA HAT — PAGKATAPOS KUMAIN SA GREENWICH",
        "width": 2560,
        "height": 1707,
        "strip": false
      }
    ],
    "strip": {
      "src": "/assets/photobooth/after-strip.jpg",
      "alt": "ORIGINAL FOUR-ROW PHOTOBOOTH STRIP — AFTER GREENWICH",
      "width": 1707,
      "height": 2560,
      "strip": true
    },
    "video": {
      "src": "/assets/photobooth/after.mp4",
      "poster": "/assets/photobooth/after-photo_1.jpg",
      "alt": "PHOTOBOOTH VIDEO — AFTER GREENWICH"
    }
  }
];

export const PHOTOBOOTH_BATCHES = batches.map(batch => ({...batch, photos: batch.photos.map(photo => ({...photo, src: mediaUrl(photo.src)})), strip: {...batch.strip, src: mediaUrl(batch.strip.src)}, video: {...batch.video, src: mediaUrl(batch.video.src), poster: mediaUrl(batch.video.poster)}}));

export const PHOTOBOOTH_LETTER = [
  "11:11 POOOO, ASAWAAAA KOOOO!!!",
  "NAALALA KO LANG POO ULIT YUNG PHOTOBOOTH NATIN NOONG OCTOBER 29. NAAALALA KO PA KUNG GAANO AKO KASAYA NOONG ARAW NA YUNNNN. PAG-UWI KO NGA POO, TINITINGNAN KO PA RIN YUNG MGA PICTURES NATIN HABANG NAPAPANGITI AT NANGUNGULILA AGAD SA CHICAAAA KOOOO.",
  "ANG AMAZING LANG ISIPIN NA KAYANG ITAGO NG ISANG MALIIT NA LITRATO YUNG NAPAKARAMING FEELINGS AT ALAALAAAA.",
  "PERO ASAWAAAA, KAHIT GAANO KAGANDA YUNG MGA PICTURES NATIN, MAY MGA BAGAY PA RING HINDI KAYANG MAKUHA NG CAMERA. YUNG KILIG KO HABANG KATABI KITA, YUNG INIT NG PAGHAWAK MO SA KAMAY KO, AT YUNG SAYA NG PUSO KO DAHIL KASAMA KO YUNG BABAE NA MAHAL NA MAHAL KOOOO.",
  "EXCITED NA AKONG MAGKAROON TAYO NG MARAMI PANG PHOTOBOOTH PICTURES HABANG LUMILIPAS ANG MGA TAON. MAY PICTURES TAYO BILANG MAGKASINTAHAN, BILANG BAGONG KASAL, BILANG MOMMY AT DADDY, AT BILANG DALAWANG MATANDANG MAHILIG PA RING MAGKISS SA HARAP NG CAMERAAAA! HSHSHSHHSSH!",
  "AT BALANG ARAW, GUSTO KONG PAGTABIHIN NATIN LAHAT NG MGA LITRATONG YUN. MAKIKITA NATIN KUNG PAANO NAGBAGO YUNG MGA BUHOK, NGITI, AT MUKHA NATIN SA PAGLIPAS NG PANAHON, HABANG IPINAGPAPASALAMAT NATIN KAY LORD YUNG NAPAKARAMING TAON NA IPINAGKALOOB NIYA SA ATING DALAWA.",
  "THE CAMERA MAY HAVE CAPTURED ONLY A FEW SECONDS OF OUR LOVE STORY, BUT I WANT TO SPEND MY LIFETIME LIVING ALL THE BEAUTIFUL MOMENTS THAT COULD NEVER FIT INSIDE THOSE LITTLE FRAMES.",
  "MAHAL NA MAHAL KITAAA, MI CHICAAAA. ANG SARAP BALIKAN NG MGA LITRATO NATIN, PERO MAS EXCITED AKONG MABUHAY KASAMA KA SA MGA ARAW NA HINDI PA NAKUKUNAN NG CAMERA.",
  "MWUAAAAAAAAAAAA! 🥹❤️"
];

export const PHOTOBOOTH_MEMORY = {
  "date": "OCTOBER 29, 2026",
  "time": "10:10 PM",
  "quote": "HANGGANG NGAYON NAKANGITI PA RIN AKO DAHIL SA ARAW NATIN KANINA. TINITINGNAN KO ULIT YUNG PHOTOBOOTH NATIN AT PARANG GUSTO KO NANG BUMALIK SA ORAS NA KASAMA KITA."
};
