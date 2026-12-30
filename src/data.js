// All the words, prices and photos on the site. Edit here; the pages follow.

export const wa = text => `https://wa.me/917010827167?text=${encodeURIComponent(text)}`;
export const instagram = 'https://www.instagram.com/merlyn_india05';
export const google = 'https://share.google/qOHA56ZASE7tNuYaS';
export const facebook = 'https://www.facebook.com/merlynindia';

export const booking = 'Hi Merlyn, I\'d like to book an appointment.';

export const services = [
  {
    id: 'hair', label: 'Hair',
    prices: [
      ['Haircut with wash and blow dry', '₹525'],
      ['Creative haircut with wash and blow dry', '₹860'],
      ['Deep U haircut', '₹775'],
      ['Blow dry and set', '₹650'],
      ['Almond oil head massage', '₹530'],
      ['Hair spa', 'From ₹870'],
      ['Root touch-up, ammonia free', '₹1,750'],
      ['Full hair colour', 'From ₹1,400'],
      ['Smoothing', 'From ₹8,000'],
      ['Keratin treatment', 'From ₹8,000'],
    ],
    message: 'Hi Merlyn, I’d like to book a hair appointment.',
    photo: { src: '/assets/services/hair.webp', width: 720, height: 960, alt: 'Long layered hair with caramel mocha highlights' },
  },
  {
    id: 'skin', label: 'Skin',
    prices: [
      ['Eyebrow threading', '₹60'],
      ['Full arms waxing', 'From ₹250'],
      ['Full legs waxing', 'From ₹610'],
      ['Face and neck de-tan with mask', '₹800'],
      ['Advanced face cleanup', '₹850'],
      ['Vitamin mask', '₹880'],
      ['Fruit facial', '₹1,040'],
      ['Gold facial', '₹1,470'],
      ['Diamond facial', '₹2,500'],
      ['Advanced Hydra facial', '₹5,499'],
    ],
    message: 'Hi Merlyn, I’d like to book a skin appointment.',
    photo: { src: '/assets/services/skin.webp', width: 720, height: 960, alt: 'Close-up of neatly shaped eyebrows' },
  },
  {
    id: 'nails', label: 'Nails',
    prices: [
      ['File and polish, fingers', '₹150'],
      ['French polish', '₹200'],
      ['Regular manicure', '₹650'],
      ['Chocolate manicure', '₹850'],
      ['Crystal crush manicure', '₹1,200'],
      ['Foot massage', '₹650'],
      ['Regular pedicure', '₹850'],
      ['Crystal crush pedicure', '₹1,200'],
      ['Exotic pedicure', '₹1,500'],
      ['Candle pedicure', '₹2,200'],
    ],
    message: 'Hi Merlyn, I’d like to book a manicure or pedicure.',
    photo: { src: '/assets/services/nails.webp', width: 720, height: 960, alt: 'Dark blue nail polish after a pedicure' },
  },
  {
    id: 'men', label: 'Men',
    prices: [
      ['Haircut with wash and blow dry', 'From ₹180'],
      ['Shave', '₹100'],
      ['Beard styling', '₹150'],
      ['Head shave', '₹220'],
      ['Coconut oil head massage', '₹335'],
      ['Hair colour, ammonia free', '₹600'],
      ['Hair spa', 'From ₹1,000'],
      ['Straightening, short hair', '₹2,695'],
    ],
    message: 'Hi Merlyn, I’d like to book a men’s appointment.',
    photo: { src: '/assets/services/men.webp', width: 640, height: 853, alt: 'Side view of a man’s burst fade haircut with volume on top', position: '0 22%' },
  },
  {
    id: 'kids', label: 'Kids',
    prices: [
      ['Boys’ haircut, under 10', '₹150'],
      ['Girls’ haircut, under 10', '₹200'],
    ],
    message: 'Hi Merlyn, I’d like to book a kids’ haircut.',
    photo: { src: '/assets/services/kids.webp', width: 560, height: 747, alt: 'Young girl with a layered, shoulder-length haircut', position: 'top' },
  },
];

export const mirrors = [
  { type: 'bridal', label: 'Bridal', src: '/assets/work/bridal.webp', alt: 'Bride in an orange silk saree holding a red and white garland' },
  { type: 'haircuts', label: 'Haircuts', src: '/assets/work/haircuts.webp', alt: 'Layered haircut with flicked ends, seen from behind' },
  { type: 'colour', label: 'Hair colour', src: '/assets/work/colour.webp', alt: 'Long layered hair in honey chocolate brown' },
  { type: 'smoothing', label: 'Smoothing and botox', src: '/assets/work/smoothing.webp', alt: 'Waist-length black hair, straight and glossy' },
  { type: 'care', label: 'Brows and pedicure', src: '/assets/work/care.webp', alt: 'Feet with dark blue nail polish after a pedicure' },
];

// play: Instagram lets this reel play on other sites.
export const gallery = [
  {
    id: 'bridal', label: 'Bridal', title: 'Bridal makeup, mehendi and sarees',
    book: 'Book bridal makeup', message: 'Hi Merlyn, I’d like to book bridal makeup.',
    reels: [
      { id: 'DahdsDfJbjr', title: 'Bridal HD makeup' },
      { id: 'DbGGpm8JJXK', title: 'Mehendi' },
      { id: 'DNNcc0ESDNJ', title: 'Saree pre-pleating' },
      { id: 'DZNDVd2pg-x', title: 'Saree pre-pleating' },
      { id: 'DUDLPv8EhBK', title: 'Saree pre-pleating' },
      { id: 'DZe_SHDJBMI', title: 'Saree pre-pleating' },
    ],
  },
  {
    id: 'haircuts', label: 'Cuts', title: 'Haircuts',
    book: 'Book a haircut', message: 'Hi Merlyn, I’d like to book a haircut.',
    reels: [
      { id: 'DgFWGiZubQb', title: 'Creative haircut', play: true },
      { id: 'DYyiRaTpC6w', title: 'Hair makeover', play: true },
      { id: 'DTzQ9Inkgwl', title: 'Textured layer cut' },
      { id: 'DPJQJn7Eihu', title: 'Textured layers' },
      { id: 'DY1xKmnxhY2', title: 'Fresh cut' },
    ],
  },
  {
    id: 'colour', label: 'Colour', title: 'Hair colour',
    book: 'Book hair colour', message: 'Hi Merlyn, I’d like to book hair colour.',
    reels: [
      { id: 'DZrXdgmJ-Ac', title: 'Honey chocolate brown' },
      { id: 'DaKIIAZJhOp', title: 'Blonde brown mahogany' },
      { id: 'DUDCbzVkleY', title: 'Caramel mocha' },
      { id: 'DXi5aCeAIfR', title: 'Mahogany brown' },
      { id: 'DUfFyg-Eum4', title: 'Caramel brown with layers' },
    ],
  },
  {
    id: 'smoothing', label: 'Smoothing', title: 'Hair smoothening and botox',
    book: 'Book hair smoothing or botox', message: 'Hi Merlyn, I’d like to book hair smoothing or botox.',
    reels: [
      { id: 'DT-btFkkYG0', title: 'Copacabana botox', play: true },
      { id: 'DZb9REaJk6l', title: 'Hair smoothing' },
      { id: 'DTkEB2ygOo5', title: 'Copacabana tanino botox' },
      { id: 'DdBF_TFJnM_', title: 'Hair botox' },
      { id: 'DTkE2ufACKc', title: 'L’Oréal smoothing' },
      { id: 'DOStSn7gPjW', title: 'Hair botox' },
      { id: 'DT5BIA8khSo', title: 'Copacabana botox' },
      { id: 'DVLpRgSkhF5', title: 'Hair botox' },
      { id: 'DZ9mM7MJvpr', title: 'Hair botox' },
      { id: 'DOnWcYSAMA9', title: 'Botox on curly hair' },
    ],
  },
  {
    id: 'care', label: 'Care', title: 'Brows and pedicure',
    book: 'Book brows or a pedicure', message: 'Hi Merlyn, I’d like to book brows or a pedicure.',
    reels: [
      { id: 'DVc9mvaAOm-', title: 'Eyebrow microblading' },
      { id: 'DNSeKAEyRtH', title: 'Candle spa pedicure' },
      { id: 'DTza6nGgG8h', title: 'Microblading in progress' },
    ],
  },
];

// The bridal page's portraits, in gallery order. view: where the arch sits on the photo, for the 3D version.
export const brides = [
  { id: 3, title: 'Pink saree, green blouse and layered gold necklaces', alt: 'Bridal look: pink silk saree, green embroidered blouse, layered gold necklaces, stone bangles and jasmine', view: { W: 500, H: 667, CX: 248, CY: 300, zoom: 1.028 } },
  { id: 7, title: 'Pink saree and veil with a gold headpiece and necklaces', alt: 'Bridal look: pink silk saree, sheer pink veil with a gold border, gold headpiece, long gold necklaces and bangles', view: { W: 580, H: 667, CX: 280, CY: 304, zoom: 1.086 } },
  { id: 6, title: 'Pink saree, green blouse, gold necklaces and long jasmine', alt: 'Bridal look: pink silk saree, green embroidered blouse, layered gold necklaces, stone bangles and long strings of jasmine', view: { W: 500, H: 667, CX: 250, CY: 290, zoom: 1.043, crown: true } },
  { id: 4, title: 'Pink saree, purple blouse and gold temple jewellery', alt: 'Bridal look: pink silk saree, purple and gold blouse, gold headpiece, long gold necklaces and pink bangles', view: { W: 580, H: 640, CX: 255, CY: 285, zoom: 1.197 } },
  { id: 5, title: 'Green and maroon saree with a stone necklace and waist belt', alt: 'Bridal look: green silk saree with maroon border and blouse, stone necklace and stone waist belt', view: { W: 500, H: 830, CX: 250, CY: 417, zoom: 1 } },
  { id: 2, title: 'Blue saree with gold necklaces and a gold waist belt', alt: 'Bridal look: blue silk saree, gold headpiece, gold temple necklaces and gold waist belt', view: { W: 587, H: 640, CX: 295, CY: 285, zoom: 1.058, crown: true } },
  { id: 8, title: 'Red saree with a pearl headpiece and pearl necklaces', alt: 'Bridal look: red silk saree, pearl and stone headpiece, pearl necklaces and jasmine', view: { W: 500, H: 882, CX: 250, CY: 394, zoom: 1.008 } },
  { id: 14, title: 'Rose gold saree, pink beaded blouse and gold headpiece', alt: 'Bridal look: rose gold silk saree, pink blouse with gold beadwork and tassels, gold headpiece and stone earrings', view: { W: 500, H: 708, CX: 245, CY: 345, zoom: 1.04 } },
  { id: 10, title: 'Coral lehenga with a white stone necklace and waist belt', alt: 'Bridal look: coral lehenga with gold embroidery, sheer coral dupatta, white stone necklace, waist belt and bangles', view: { W: 500, H: 785, CX: 250, CY: 335, zoom: 1.106 } },
  { id: 11, title: 'Orange saree with gold temple necklaces and earrings', alt: 'Bridal look: orange silk saree, gold headpiece, gold temple choker, long gold necklaces and bell earrings', view: { W: 500, H: 667, CX: 292, CY: 291, zoom: 1.2 } },
  { id: 15, title: 'Green and purple saree with gold necklaces and a waist belt', alt: 'Bridal look: green and purple silk saree, gold headpiece, layered gold necklaces, stone waist belt and gold bangles', view: { W: 500, H: 818, CX: 240, CY: 367, zoom: 1 } },
  { id: 12, title: 'Red lace saree and veil with green stone bangles', alt: 'Bridal look: red lace saree and veil, silver headpiece, green stone necklaces, bangles and ring', view: { W: 500, H: 667, CX: 245, CY: 272, zoom: 1.113, crown: true } },
  { id: 9, title: 'White and red saree, red blouse and gold necklaces', alt: 'Bridal look: white saree with red print, red embroidered blouse, gold headpiece, gold necklaces and red bangles', view: { W: 500, H: 667, CX: 235, CY: 272, zoom: 1.113, crown: true } },
  { id: 16, title: 'Purple saree with white stone necklaces and bangles', alt: 'Bridal look: purple saree with silver embroidery, white stone necklaces, earrings and bangles', view: { W: 500, H: 741, CX: 250, CY: 354, zoom: 1.02 } },
  { id: 13, title: 'Red lace saree and veil with a long white stone necklace', alt: 'Bridal look: red lace saree and veil, green stone choker, long white stone necklace and jasmine', view: { W: 500, H: 667, CX: 265, CY: 329, zoom: 1.137 } },
  { id: 17, title: 'Red saree with a woven gold border', alt: 'Bridal look: red silk saree with a woven gold border, seen from the back, with long curled hair', view: { W: 500, H: 770, CX: 248, CY: 352, zoom: 1.01 } },
  { id: 18, title: 'Blue and gold blouse, gold temple jewellery and jasmine', alt: 'Bridal look: blue silk blouse with gold embroidery, gold forehead ornament, temple earrings, jasmine and yellow bangles', view: { W: 500, H: 556, CX: 240, CY: 244, zoom: 1.19 } },
  { id: 19, title: 'Yellow silk saree, pink blouse and white stone jewellery', alt: 'Bridal look: yellow silk saree, pink blouse with a gold border, white stone necklaces, waist belt and henna', view: { W: 500, H: 706, CX: 268, CY: 330, zoom: 1 } },
  { id: 20, title: 'Blush satin gown with beadwork and a pendant necklace', alt: 'Bridal look: blush satin gown with white beadwork, pendant necklace and gold bracelets', view: { W: 500, H: 640, CX: 247, CY: 270, zoom: 1.14, crown: true } },
  { id: 23, title: 'Yellow satin lehenga with floral and pearl jewellery', alt: 'Bridal look: yellow satin lehenga with floral embroidery, and a headpiece, earrings, necklace and bracelet of pink and yellow flowers with pearls', view: { W: 500, H: 800, CX: 266, CY: 385, zoom: .92 } },
  { id: 22, title: 'Blue and lilac silk saree, gold temple jewellery and a stone waist belt', alt: 'Bridal look: blue and lilac silk saree, blue blouse with gold embroidery, gold headpiece, temple necklace, waist belt and henna', view: { W: 500, H: 821, CX: 228, CY: 392, zoom: .95 } },
];

export const brands = [
  [
    { name: 'L\'Oréal Professionnel Paris', logo: '/assets/brands/loreal.webp' },
    { name: 'Schwarzkopf Professional', logo: '/assets/brands/schwarzkopf.svg' },
    { name: 'Raaga Professional', logo: '/assets/brands/raaga.webp' },
    { name: 'Skin Miracle', logo: '/assets/brands/skin-miracle.webp' },
  ],
  [
    { name: 'SeaSoul', logo: '/assets/brands/seasoul.webp' },
    { name: 'O3+ Professional', logo: '/assets/brands/o3plus.webp' },
    { name: 'Bombini' },
    { name: 'Mintree', logo: '/assets/brands/mintree.svg' },
  ],
];

// Before and after: each post on Instagram is one picture with both halves, cut in two here. w and h are the size of each half.
export const pairs = [
  { id: 'CUSGMPwMVYR', title: 'Hair smoothing', before: 'long black curls', after: 'straight black hair with a blunt end', w: 507, h: 1048 },
  { id: 'CYncp_qhhIM', title: 'Hair smoothing', before: 'loose, uneven curls', after: 'straight, glossy hair to the waist', w: 516, h: 1048 },
  { id: 'CSJVGoGnQzi', title: 'Hair smoothing', before: 'frizzy, wavy hair', after: 'sleek, straight black hair', w: 516, h: 1048 },
  { id: 'CS00ZD2H-oj', title: 'Extenso smoothing', before: 'long hair with rough, wavy ends', after: 'straight, even hair below the waist', w: 516, h: 1048 },
  { id: 'CRL3TpxgNvv', title: 'Hair smoothing', before: 'tight brown curls down the back', after: 'straight, smooth hair to the waist', w: 487, h: 991 },
  { id: 'CRG43LCgK-k', title: 'Schwarzkopf smoothing', before: 'thick, wavy shoulder-length hair', after: 'smooth, straight shoulder-length hair', w: 515, h: 1076 },
  { id: 'CSYXKIrHpmq', title: 'Hair smoothing', before: 'wavy layered hair', after: 'straight layered hair in a V shape', w: 515, h: 1048 },
  { id: 'Ca9cF5eLD3x', title: 'Hair smoothing', before: 'long, slightly wavy hair', after: 'straight, smooth long hair', w: 482, h: 968 },
  { id: 'CcxEUxyrImZ', title: 'Hair smoothing', before: 'long brown hair with waves', after: 'straight, shiny brown hair', w: 536, h: 880 },
  { id: 'Cfa8Fw5hMvW', title: 'Layer cut', before: 'layered cut worn loose', after: 'the same cut in a high ponytail', w: 482, h: 968 },
  { id: 'CRp9m5UgjtA', title: 'Kids’ bob cut', before: 'a girl’s shoulder-length hair', after: 'a neat short bob, seen from the front and the back', w: 535, h: 1076 },
];
