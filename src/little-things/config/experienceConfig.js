/**
 * Centralized configuration and asset registry for
 * "The Little Things I Keep" (/little-things/).
 *
 * To replace any illustrated keepsake with a candid photograph later:
 * 1. Add/upload the photo through the project's Firebase Storage media pipeline.
 * 2. Update the matching `src` (and `width` / `height` / `alt`) in `ASSETS` below.
 * 3. Set `isPlaceholder: false`.
 */
export const EXPERIENCE_CONFIG = Object.freeze({
  title: 'THE LITTLE THINGS I KEEP',
  subtitle: 'A Little Piece of You, Wherever I Go.',
  browserTitle: '11:11 PM · THE LITTLE THINGS I KEEP',
  slug: '/little-things/',
  dateLabel: 'December 27, 2026',
  timeLabel: '11:11 PM',
  dedicatedTo: 'Chica',
  from: 'Chico',
  themeColor: '#111e18',

  // Optional authorized audio file. Never autoplays; when `src` is provided,
  // a quiet play/pause button appears in the top bar.
  audio: Object.freeze({
    src: null,
    label: 'Quiet melody',
  }),
});

export const ASSETS = Object.freeze({
  // Chapter Two — The Little Memories of Today
  oatmeal: Object.freeze({
    src: '/scenes/little-things/keepsake-oatmeal.webp',
    width: 960,
    height: 720,
    alt: 'A warm ceramic bowl of creamy oatmeal drizzled with honey and golden brown sugar on a deep forest-green placemat in morning sunlight.',
    isPlaceholder: true,
    note: 'Illustrated keepsake — swap with your morning oatmeal screenshot or photo anytime.',
  }),
  pasta: Object.freeze({
    src: '/scenes/little-things/real-grab-pasta-bag.webp',
    width: 868,
    height: 1156,
    objectPosition: '50% 34%',
    alt: 'The WalterMart Grab delivery paper bag with the December 27, 2026 receipt for two Royal Creamy Mushroom Truffle Pasta kits.',
    isPlaceholder: false,
  }),
  chicobaraPasta: Object.freeze({
    src: '/scenes/little-things/real-chicobara-pasta-boxes.webp',
    width: 868,
    height: 1156,
    objectPosition: '50% 24%',
    alt: 'CHICOOOBARA the plush capybara sitting proudly behind both Royal Creamy Mushroom Truffle Pasta kits, with Naka the blue-haired doll (naka-nganga) peeking behind.',
    isPlaceholder: false,
  }),
  chicobaraBag: Object.freeze({
    src: '/scenes/little-things/real-chicobara-bag.webp',
    width: 868,
    height: 1156,
    objectPosition: '50% 16%',
    alt: 'CHICOOOBARA posing right beside the WalterMart Grab delivery bag and receipt, with Naka the blue-haired doll peeking behind.',
    isPlaceholder: false,
  }),
  maryGraceCard: Object.freeze({
    src: '/scenes/little-things/real-birthday-card-open.webp',
    width: 821,
    height: 1200,
    objectPosition: '50% 34%',
    alt: 'The handwritten Café Mary Grace birthday card rediscovered today reading Happy Birthday Tita Lyn! from, Keith.',
    isPlaceholder: false,
  }),
  maryGraceTag: Object.freeze({
    src: '/scenes/little-things/real-birthday-card-tag.webp',
    width: 675,
    height: 1200,
    objectPosition: '50% 44%',
    alt: 'The folded Café Mary Grace birthday note tied with a shimmering gold cord and round gift tag.',
    isPlaceholder: false,
  }),
  alagangChicooo: Object.freeze({
    src: '/assets/care-package/ch05-nov09-alagang-chicooo.jpg',
    width: 960,
    height: 1280,
    alt: 'Our real Alagang Chicooo keepsake photograph remembering the care items sent with love.',
    isPlaceholder: false,
  }),
  experimentalDinner: Object.freeze({
    src: '/scenes/little-things/keepsake-experimental-dinner.webp',
    width: 960,
    height: 720,
    alt: 'A cozy Filipino home dinner table with a pan-seared burger patty beside a steaming bowl of sinigang na bangus and rice.',
    isPlaceholder: true,
    note: 'Illustrated keepsake — swap with Chica’s dinner photo anytime.',
  }),

  // Chapter Three — Packing a Little Piece of You
  photoboothStrip: Object.freeze({
    src: '/assets/photobooth/after-strip.jpg',
    width: 800,
    height: 2400,
    alt: 'Our real photobooth picture strip tucked safely inside the suitcase.',
    isPlaceholder: false,
  }),
  photoboothBefore: Object.freeze({
    src: '/assets/photobooth/before-strip.jpg',
    width: 800,
    height: 2400,
    alt: 'A second photobooth strip memory from our October 29 date.',
    isPlaceholder: false,
  }),
  travelEssentials: Object.freeze({
    src: '/scenes/little-things/suitcase-essentials.webp',
    width: 960,
    height: 720,
    alt: 'Thoughtful travel essentials neatly arranged on cream linen beside a deep forest-green cotton pouch.',
    isPlaceholder: true,
    note: 'Illustrated keepsake — swap with a photo of the actual travel essentials she gave you.',
  }),
  sunflowerCrochet: Object.freeze({
    src: '/scenes/little-things/suitcase-sunflower-crochet.webp',
    width: 960,
    height: 720,
    alt: 'A hand-crocheted golden sunflower accessory with forest-green leaves resting on warm cream paper.',
    isPlaceholder: true,
    note: 'Illustrated keepsake — swap with a photo of her actual sunflower crochet accessory.',
  }),
  chicaaabaraaa: Object.freeze({
    src: '/assets/sidebyside/chicabara-flowers.jpg',
    width: 960,
    height: 1280,
    alt: 'CHICAAABARAAA, the beloved capybara plush resting with flowers, carried closely wherever Chico goes.',
    isPlaceholder: false,
  }),

  // Chapter Four — Three Days in Ilocos
  ilocosRoadtrip: Object.freeze({
    src: '/scenes/little-things/ilocos-roadtrip.webp',
    width: 1200,
    height: 675,
    alt: 'A winding provincial countryside road sweeping through green rice fields toward misty blue-green mountains in Banna, Ilocos Norte at golden hour.',
    isPlaceholder: false,
  }),

  // Chapter Five — Our Little Farmhouse (Imagined Future Concept)
  farmhouseHero: Object.freeze({
    src: '/scenes/little-things/farmhouse-hero.webp',
    width: 1200,
    height: 675,
    alt: 'An imagined golden-afternoon countryside farmhouse in Banna, Ilocos Norte with a timber veranda, garden, warm windows, and covered side garage.',
    isPlaceholder: false,
  }),
  farmhouseVeranda: Object.freeze({
    src: '/scenes/little-things/farmhouse-veranda.webp',
    width: 960,
    height: 720,
    alt: 'Two handmade ceramic coffee cups steaming side by side on a rustic timber veranda overlooking a sunlit garden and misty hills.',
    isPlaceholder: false,
  }),
  farmhouseInterior: Object.freeze({
    src: '/scenes/little-things/farmhouse-interior.webp',
    width: 960,
    height: 720,
    alt: 'A warm sunlit farmhouse interior where a spacious rustic kitchen opens into a quiet dedicated home office desk.',
    isPlaceholder: false,
  }),
  farmhouseGarage: Object.freeze({
    src: '/scenes/little-things/farmhouse-garage-choco.webp',
    width: 960,
    height: 720,
    alt: 'A clean covered timber-and-stone side garage sheltering Choco, a sleek dark adventure motorcycle, beside lush garden foliage.',
    isPlaceholder: false,
  }),
});
