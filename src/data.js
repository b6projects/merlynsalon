// All the words, prices and photos on the site. Edit here; the pages follow.

export const wa = text => `https://wa.me/917010827167?text=${encodeURIComponent(text)}`;
export const instagram = 'https://www.instagram.com/merlyn_india05';
export const google = 'https://share.google/qOHA56ZASE7tNuYaS';
export const facebook = 'https://www.facebook.com/share/1K4LQsCsoG/';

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
    book: 'Book a hair appointment', message: 'Hi Merlyn, I’d like to book a hair appointment.',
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
    book: 'Book a skin appointment', message: 'Hi Merlyn, I’d like to book a skin appointment.',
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
    book: 'Book a manicure or pedicure', message: 'Hi Merlyn, I’d like to book a manicure or pedicure.',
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
    book: 'Book a men’s appointment', message: 'Hi Merlyn, I’d like to book a men’s appointment.',
    photo: { src: '/assets/services/men.webp', width: 640, height: 853, alt: 'Side view of a man’s burst fade haircut with volume on top', position: '0 22%' },
  },
  {
    id: 'kids', label: 'Kids',
    prices: [
      ['Boys’ haircut, under 10', '₹150'],
      ['Girls’ haircut, under 10', '₹200'],
    ],
    book: 'Book a kids’ haircut', message: 'Hi Merlyn, I’d like to book a kids’ haircut.',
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
