/* ==========================================================================
   VOID ENTERTAINMENT — SITE CONTENT
   --------------------------------------------------------------------------
   Day-to-day edits (weekly schedule, WhatsApp number, brand info) go in
   `./content.json`, not this file — see the note below. Venues, past nights,
   stats and how-it-works still live here, further down.

   >>> STEP 1: PUT YOUR REAL WHATSAPP NUMBER IN `brand.whatsapp` IN content.json. <<<
       Format: country code + number, digits only, no +, no spaces.
       Example for +91 98765 43210  ->  '919876543210'
   ========================================================================== */

/* --------------------------------------------------------------------------
   `brand`, `weekLabel` and `week` now live in `./content.json`, not here.
   That is the file the admin panel (the lock icon in the nav) edits and
   commits straight to GitHub — see src/lib/admin.js and api/save-content.js.
   To change them by hand, just edit content.json the same way you always
   edited this file; nothing else about the shape has changed.
   -------------------------------------------------------------------------- */
import content from './content.json'

export const brand = content.brand
export const weekLabel = content.weekLabel
export const week = content.week

/* --------------------------------------------------------------------------
   VENUES
   Coordinates and addresses are real. `image` points at /public/media/venues/.
   Drop a JPG at that exact path and it appears automatically. If the file is
   missing, the card falls back to a generated gradient — nothing breaks.
   -------------------------------------------------------------------------- */
export const venues = [
  {
    slug: 'mercii',
    name: 'MERCII',
    area: 'Santacruz West',
    pin: '400054',
    coords: [19.0812, 72.8347],
    door: '20:00',
    close: '01:30',
    floor: 'Lower ground',
    capacity: '220',
    sound: 'House · Commercial · Open format',
    dress: 'Smart. No shorts, no slides, no sportswear.',
    address:
      'B1, Lower Ground Floor, Crest Building, Plot 81C, Linking Road, Santacruz West, Mumbai 400054',
    maps: 'https://www.google.com/maps/search/?api=1&query=MERCII+Mumbai&query_place_id=ChIJRYf96DvJ5zsR0lMIKkVyCK8',
    blurb:
      'The dressed-up room on Linking Road. Dinner runs early, then the lights drop around eleven and the whole floor turns. Tightest door in Santacruz — which is exactly why you want us on it.',
    best: 'Friday',
    tags: ['Dinner into party', 'Tight door', 'Big-spend crowd'],
    image: '/media/venues/mercii.jpg',
    images: ['/media/venues/mercii.jpg', '/media/venues/mercii-2.jpg', '/media/venues/mercii-3.jpg'],
  },
  {
    // Verified via launch coverage (Restaurant India, Free Press Journal)
    // and listings: 6th floor of Hotel Sahara Star, 120 covers, European
    // dining that turns into a nightlife room. `door`/`close`, `best`,
    // `dress` and the coordinates (the hotel's) are sensible defaults —
    // confirm with the venue and edit here.
    slug: 'belmarose',
    name: 'BELMAROSE',
    area: 'Sahara Star · Vile Parle East',
    pin: '400099',
    coords: [19.0957, 72.854],
    door: '19:00',
    close: '01:30',
    floor: '6th floor, Hotel Sahara Star',
    capacity: '120 covers',
    sound: 'Lounge early · Commercial · Bollywood late',
    dress: 'Dressed up. This is a hotel room — look the part.',
    address:
      '6th Floor, Hotel Sahara Star, Nehru Road, Navpada, Vile Parle East, Mumbai 400099',
    maps: 'https://www.google.com/maps/search/?api=1&query=Belmarose+Sahara+Star+Mumbai',
    blurb:
      'Roman busts, a glowing coffered ceiling and red velvet, six floors up inside Sahara Star. It opens as a European dining room and ends the night as one of the loudest floors near the airport. Tables here are the whole game — we hold them.',
    best: 'Saturday',
    tags: ['Dinner into party', 'Hotel room', 'Table-led'],
    image: '/media/venues/belmarose.jpg',
    images: ['/media/venues/belmarose.jpg', '/media/venues/belmarose-2.jpg'],
  },
  {
    // Verified via launch coverage (Curly Tales, Restaurant India) and
    // listings: 30th floor of Parinee I, 12,000 sq ft, constellation theme,
    // zodiac cocktails, opens 18:00. Coordinates are approximate (the
    // building); `best` and `dress` are defaults — edit freely.
    slug: 'alta-stella',
    name: 'ALTA STELLA',
    area: 'Andheri West',
    pin: '400053',
    coords: [19.1336, 72.8365],
    door: '18:00',
    close: '01:30',
    floor: '30th floor · 12,000 sq ft',
    sound: 'Sundowner house · Commercial · Bollywood',
    dress: 'Rooftop glam. Sharp after sunset.',
    address:
      '30th Floor, Parinee I, Shah Industrial Estate, off Veera Desai Road, Andheri West, Mumbai 400053',
    maps: 'https://www.google.com/maps/search/?api=1&query=Alta+Stella+Parinee+I+Andheri+West+Mumbai',
    blurb:
      'Thirty floors above Andheri with the whole skyline under you. Built around the night sky — a ceiling of stars, a cocktail for every zodiac sign — and it fills from sunset. The window tables are the ones everybody asks for. Ask us first.',
    best: 'Saturday',
    tags: ['Sky-high', 'Skyline view', 'Zodiac cocktails'],
    image: '/media/venues/alta-stella.jpg',
    images: ['/media/venues/alta-stella.jpg', '/media/venues/alta-stella-2.jpg', '/media/venues/alta-stella-3.jpg'],
  },
  {
    // Verified via listings (LBB, EazyDiner, magicpin): Palm Grove,
    // opposite Ramada Plaza, Juhu Tara Road; open 17:00–01:30 daily.
    // Coordinates are approximate; `best`, `sound` and `dress` are
    // defaults — edit freely.
    slug: 'bar-bank',
    name: 'BAR BANK',
    area: 'Juhu',
    pin: '400049',
    coords: [19.0935, 72.8262],
    door: '17:00',
    close: '01:30',
    floor: 'Open-air courtyard',
    sound: 'Commercial · Bollywood · Sing-along sets',
    dress: 'Easy. Come as you are, just not in beachwear.',
    address:
      'Palm Grove, opposite Ramada Plaza, Juhu Tara Road, Juhu, Mumbai 400049',
    maps: 'https://www.google.com/maps/search/?api=1&query=Bar+Bank+Juhu+Mumbai',
    blurb:
      'A fairground for adults off Juhu Tara Road. Open sky, festoon lights, food trucks, and drink prices ticking on the big boards like a trading floor. The easiest big-group night in the city — and it gets properly loud after ten.',
    best: 'Friday',
    tags: ['Open-air', 'Big groups', 'Live price boards'],
    image: '/media/venues/bar-bank.jpg',
    images: ['/media/venues/bar-bank.jpg', '/media/venues/bar-bank-2.jpg', '/media/venues/bar-bank-3.jpg'],
  },
  {
    slug: 'baglami',
    name: 'BAĞLAMI',
    area: 'BKC · Bandra East',
    pin: '400098',
    coords: [19.0669, 72.866],
    door: '19:00',
    close: '01:30',
    floor: 'INS Tower, G Block',
    capacity: '400',
    sound: 'Bollywood · Turkish · Open format',
    dress: 'Party smart. Collars help after midnight.',
    address:
      'INS Tower, G Block, BKC 7, opposite NMACC, Bandra Kurla Complex, Bandra East, Mumbai 400098',
    maps: 'https://www.google.com/maps/search/?api=1&query=Baglami+Mumbai+BKC&query_place_id=ChIJgynv30zJ5zsRQFUvz43Dn-Q',
    blurb:
      'Anatolian room opposite NMACC that runs a strict two-hour dining slot, then flips into the loudest Bollywood floor in BKC. Miss your slot and you lose the table — so let us hold it.',
    best: 'Saturday',
    tags: ['Slot system', 'Bolly floor', 'Corporate crowd'],
    image: '/media/venues/baglami.jpg',
    images: ['/media/venues/baglami.jpg', '/media/venues/baglami-2.jpg', '/media/venues/baglami-3.jpg'],
  },
  {
    slug: 'onrique',
    name: 'ONRIQUE',
    area: 'Santacruz West',
    pin: '400054',
    coords: [19.0819, 72.8348],
    door: '19:30',
    close: '01:30',
    floor: 'Rooftop · 12th & 13th floor',
    capacity: '180',
    sound: 'Afro house · Melodic · Latin',
    dress: 'Rooftop smart casual. Layer up in winter.',
    address:
      'Rooftop, Krishna Heritage, 12–14 Linking Road, above Landmark Cars, Santacruz West, Mumbai 400054',
    maps: 'https://www.google.com/maps/search/?api=1&query=Onrique+Mumbai&query_place_id=ChIJhbOxfc_J5zsR2WMZGQL67C0',
    blurb:
      'Open sky above Linking Road. Slower burn than the basements — Caribbean and Afro house, actual conversation until midnight, then it lifts. Best sunset seat in Santacruz and there are only nine of them.',
    best: 'Thursday',
    tags: ['Rooftop', 'Sunset seating', 'Afro house'],
    image: '/media/venues/onrique.jpg',
    images: ['/media/venues/onrique.jpg', '/media/venues/onrique-2.jpg', '/media/venues/onrique-3.jpg'],
  },
  {
    slug: 'bastian-beach',
    name: 'BASTIAN BEACH CLUB',
    area: 'Juhu',
    pin: '400049',
    coords: [19.1093, 72.8244],
    door: '17:00',
    close: '01:00',
    floor: 'Sun-N-Sand, ground',
    capacity: '600',
    sound: 'Open format · Deep house · Sundowner sets',
    dress: 'Resort. Linen, not lounge-wear.',
    address:
      'Ground Floor, Sun-N-Sand Hotel, off Juhu Road, Juhu, Mumbai 400049',
    maps: 'https://www.google.com/maps/search/?api=1&query=Bastian+Beach+Club+Mumbai&query_place_id=ChIJTSkdptHJ5zsR_lpkPAHGFj0',
    blurb:
      'The big one. Indoor room plus an outdoor pool deck facing the water, Caribbean build, and a cover charge that hurts if you walk up cold. Weekend tables go a week out. This is the one people call us for.',
    best: 'Sunday',
    tags: ['Poolside', 'Sundowner', 'High cover — we cut it'],
    image: '/media/venues/bastian-beach.jpg',
    images: [
      '/media/venues/bastian-beach.jpg',
      '/media/venues/bastian-beach-2.jpg',
      '/media/venues/bastian-beach-3.jpg',
      '/media/venues/bastian-beach-4.jpg',
    ],
  },
  {
    // Press coverage (Free Press Journal, mid-day) places Megumi on the
    // ninth level of a Santacruz West building, with a robata grill and
    // sushi bar. The exact street address was not confirmed — fill it in.
    slug: 'megumi',
    name: 'MEGUMI',
    area: 'Santacruz West',
    pin: '400054',
    coords: [19.0805, 72.8365],
    door: '20:00',
    close: '01:30',
    floor: 'Ninth level',
    capacity: '160',
    sound: 'Japanese lounge · Deep house · Late-night DJ sets',
    dress: 'Elevated smart. Dress sharp after nine.',
    address: 'Santacruz West, Mumbai 400054',
    maps: 'https://www.google.com/maps/search/?api=1&query=Megumi+Santacruz+Mumbai',
    blurb:
      'A robata grill and a sushi bar under a woven canopy, nine floors up. The quietest-looking door in Santacruz hides the loudest room past midnight — serious sound system, and a table map we know cold.',
    best: 'Wednesday',
    tags: ['Dinner to floor', 'Nikkei kitchen', 'Late-night DJs'],
    image: '/media/venues/megumi.jpg',
    images: ['/media/venues/megumi.jpg', '/media/venues/megumi-2.jpg', '/media/venues/megumi-3.jpg'],
  },
  {
    // Address corrected from listings and press (Free Press Journal, LBB):
    // Plot 757, S.V. Road, Khar West — an all-white, Greece-themed all-day
    // room with three bars including a shot bar. Coordinates approximate.
    slug: 'all-saints',
    name: 'ALL SAINTS',
    area: 'Khar West',
    pin: '400052',
    coords: [19.0712, 72.8362],
    door: '20:00',
    close: '01:30',
    floor: 'Ground + mezzanine',
    capacity: '250',
    sound: 'Commercial · House · Bollywood late',
    dress: 'Smart casual. White photographs well here.',
    address: 'Plot 757, Swami Vivekananda Road, Khar West, Mumbai 400052',
    maps: 'https://www.google.com/maps/search/?api=1&query=All+Saints+Khar+West+Mumbai',
    blurb:
      'All white, all arches — a slice of Santorini on S.V. Road with three bars, one of them just for shots. Brunch crowd by day, birthday tables working through the shot bar by night. Books out early on weekends.',
    best: 'Saturday',
    tags: ['Three bars', 'Shot bar', 'Birthday favourite'],
    image: '/media/venues/all-saints.jpg',
    images: ['/media/venues/all-saints.jpg', '/media/venues/all-saints-2.jpg', '/media/venues/all-saints-3.jpg'],
  },
  {
    // Verified: Savoy Chambers address, PIN, hours, founders and concept
    // via India Food Network's launch coverage and Zomato's listing.
    // Coordinates decoded from Mappls' listing for the same building
    // (Takumi, also in Savoy Chambers). `door`, `floor` and `best` are
    // reasonable defaults, not independently confirmed — edit freely from
    // /admin if you have the exact details.
    slug: 'linking-house',
    name: 'LINKING HOUSE',
    area: 'Santacruz West',
    pin: '400054',
    coords: [19.0855, 72.8349],
    door: '19:00',
    close: '01:30',
    floor: 'Ground floor',
    capacity: '250',
    sound: 'All-day lounge · Karaoke nights · Sufi sessions',
    dress: 'Smart casual. Relaxed by day, sharper after dark.',
    address: 'Savoy Chambers, Linking Road Extension, Hasmukh Nagar, Santacruz West, Mumbai 400054',
    maps: 'https://www.google.com/maps/search/?api=1&query=Linking+House+Santacruz+West+Mumbai',
    blurb:
      'An all-day social culinary house on Linking Road — opens with coffee, closes with cocktails. Fire-led dinners and migratory-bird cocktails up front; a back room with a pool table and board games that turns into karaoke and Sufi nights once the kitchen slows down.',
    best: 'Thursday',
    tags: ['All-day café to bar', 'Fire-led kitchen', 'Karaoke & Sufi nights'],
    image: '/media/venues/linking-house.jpg',
    images: ['/media/venues/linking-house.jpg'],
  },
]

/* --------------------------------------------------------------------------
   REELS — pulled from the public @_voidentertainment Instagram. `code` is
   the bit after /reel/ in the reel's link; the site plays it through
   Instagram's own embed player, so views still count on Instagram.
   `poster` is the cover still in /public/media/reels/. To add one: save a
   cover image as /public/media/reels/<code>.jpg and add a line here.
   -------------------------------------------------------------------------- */
export const reels = [
  { code: 'Ddgdga1MKuB', caption: 'When the crowd goes louder than the music' },
  { code: 'DdLoDQVssSh', caption: 'The crowd never expected this' },
  { code: 'DfpSnRqyRQH', caption: 'The club said: start Bollywood' },
  { code: 'DdbmopNy7ax', caption: 'Tere Liye will always be a club favourite' },
  { code: 'Df_sxTfAOFB', caption: 'This energy or nothing' },
  { code: 'Dgnu8MnRhIS', caption: 'Being into events must be so fun and glamour' },
  { code: 'DgzQ1U5o9xs', caption: 'Behind the decks' },
  { code: 'DgubqYgIaWv', caption: 'Me with people I just met at the club' },
  { code: 'DciOPMrKwZI', caption: 'Live on the mic' },
  { code: 'DcosfzJI3D5', caption: 'This is a sign. Live it.' },
].map((r) => ({
  ...r,
  poster: `/media/reels/${r.code}.jpg`,
  url: `https://www.instagram.com/reel/${r.code}/`,
}))

/* --------------------------------------------------------------------------
   PAST NIGHTS — video + photo wall. Lives in ./content.json now too, same
   as brand/weekLabel/week — the admin panel's "What it looks like" editor
   and photo/video uploader both write here. For each item you can supply
   EITHER:
     youtube: 'VIDEO_ID'        (from https://youtube.com/watch?v=VIDEO_ID)
     OR video: '/media/videos/your-file.mp4'
   `poster` is the still frame. Missing files fall back to a gradient tile.
   -------------------------------------------------------------------------- */
export const pastNights = content.pastNights

export const stats = [
  { value: '10+', label: 'Venues', note: 'All over Mumbai' },
  { value: '11k+', label: 'Entries sorted', note: 'Since 2022' },
  { value: '6k+', label: 'Tables booked', note: 'Confirmed on WhatsApp' },
]

export const howItWorks = [
  {
    step: 'Message the desk',
    body: 'One WhatsApp with your date, headcount and which room you want. No forms, no app, no deposit to talk.',
  },
  {
    step: 'We price the door',
    body: 'You get back the real number — guestlist cutoff, stag rate, minimum spend if you want a table. Straight comparison against walking up cold.',
  },
  {
    step: 'Name goes down',
    body: 'Confirmed on WhatsApp with the door time and who to ask for. Turn up, say Void, walk in.',
  },
]
