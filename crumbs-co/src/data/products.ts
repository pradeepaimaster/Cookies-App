import type { Product } from '@/types';

/**
 * Product photos: free Unsplash photos (unsplash.com/license: free for commercial use,
 * no attribution required), served from Unsplash's image CDN at a size that fits the cards.
 * To use your own photo, put a file in public/products/ and set image: '/products/<file>.jpg'.
 */
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&h=800&q=75`;

/** Cake prices are for 0.5 kg; bigger sizes add a delta. */
const cakeSizes = (price: number) => [
  { label: '0.5 kg', priceDelta: 0 },
  { label: '1 kg', priceDelta: price - 50 },
  { label: '2 kg', priceDelta: price * 3 - 150 },
];

export const products: Product[] = [
  // ───────────── Cookies (box of 6) ─────────────
  {
    id: 'choco-chip-classic',
    name: 'Choco Chip Classic',
    category: 'cookies',
    price: 249,
    image: photo('1634188023615-7e08901193b6'),
    description:
      'Golden, buttery edges with a soft, chewy middle and generous chunks of 54% dark chocolate. Box of 6, baked the morning they ship.',
    rating: 4.8,
    tags: ['bestseller'],
    inStock: true,
  },
  {
    id: 'double-dark-brownie-cookie',
    name: 'Double Dark Brownie Cookie',
    category: 'cookies',
    price: 299,
    image: photo('1582623201359-74e936ed48c4'),
    description:
      'Fudgy like a brownie, shaped like a cookie. Dutch cocoa dough with dark and milk chocolate chunks and a crackly top. Box of 6.',
    rating: 4.7,
    tags: ['bestseller', 'eggless'],
    inStock: true,
  },
  {
    id: 'oatmeal-raisin',
    name: 'Oatmeal Raisin',
    category: 'cookies',
    price: 229,
    image: photo('1757451628318-af04456154e7'),
    description:
      'Rolled oats, plump raisins, a pinch of cinnamon and brown sugar. Made with coconut oil — fully plant-based. Box of 6.',
    rating: 4.3,
    tags: ['vegan', 'eggless'],
    inStock: true,
  },
  {
    id: 'red-velvet-crinkle',
    name: 'Red Velvet Crinkle',
    category: 'cookies',
    price: 279,
    image: photo('1621303838226-5dc7130d5e19'),
    description:
      'Soft cocoa-buttermilk cookies rolled in powdered sugar so they crack open in the oven, with white chocolate inside. Box of 6.',
    rating: 4.6,
    tags: ['new'],
    inStock: true,
  },
  {
    id: 'peanut-butter-crunch',
    name: 'Peanut Butter Crunch',
    category: 'cookies',
    price: 259,
    image: photo('1611082191524-1c049443f288'),
    description:
      'Roasted peanut butter dough with crunchy salted peanuts and a sprinkle of flaky sea salt. Sweet, salty, nutty. Box of 6.',
    rating: 4.5,
    tags: ['eggless'],
    inStock: true,
  },
  {
    id: 'matcha-white-choc',
    name: 'Matcha White Choc',
    category: 'cookies',
    price: 319,
    image: photo('1757345016219-7b3b8a1b9fba'),
    description:
      'Ceremonial-grade Japanese matcha and creamy white chocolate. Earthy, mellow and not too sweet. Box of 6.',
    rating: 4.4,
    tags: ['new', 'eggless'],
    inStock: true,
  },
  {
    id: 'nutella-stuffed',
    name: 'Nutella Stuffed',
    category: 'cookies',
    price: 349,
    image: photo('1661417117093-ba2c544c245e'),
    description:
      'Thick brown-butter cookies with a molten Nutella centre. Warm them for 10 seconds for the full lava effect. Box of 4.',
    rating: 4.9,
    tags: ['bestseller'],
    inStock: true,
  },
  {
    id: 'almond-biscotti',
    name: 'Almond Biscotti',
    category: 'cookies',
    price: 299,
    image: photo('1777665998483-54f328e79eeb'),
    description:
      'Twice-baked Italian biscotti with whole roasted almonds and orange zest. Built for dunking in coffee. Pack of 10.',
    rating: 4.2,
    tags: ['vegan', 'eggless'],
    inStock: false,
  },

  // ───────────── Cakes (price for 0.5 kg) ─────────────
  {
    id: 'belgian-chocolate-truffle',
    name: 'Belgian Chocolate Truffle',
    category: 'cakes',
    price: 649,
    image: photo('1602351447937-745cb720612f'),
    description:
      'Three layers of moist chocolate sponge, Belgian dark chocolate ganache and a glossy truffle drip. Our most-ordered celebration cake.',
    rating: 4.9,
    tags: ['bestseller'],
    sizes: cakeSizes(649),
    flavours: ['Classic dark', 'Hazelnut praline', 'Orange zest'],
    inStock: true,
  },
  {
    id: 'red-velvet-cake',
    name: 'Red Velvet',
    category: 'cakes',
    price: 699,
    image: photo('1586788680434-30d324b2d46f'),
    description:
      'Velvety cocoa-buttermilk sponge layered with whipped cream-cheese frosting and finished with red velvet crumbs. Eggless.',
    rating: 4.8,
    tags: ['bestseller', 'eggless'],
    sizes: cakeSizes(699),
    flavours: ['Classic cream cheese', 'White chocolate'],
    inStock: true,
  },
  {
    id: 'blueberry-cheesecake',
    name: 'Blueberry Cheesecake',
    category: 'cakes',
    price: 799,
    image: photo('1533134242443-d4fd215305ad'),
    description:
      'New York–style baked cheesecake on a buttery biscuit base, topped with a tangy wild blueberry compote.',
    rating: 4.7,
    tags: ['new'],
    sizes: cakeSizes(799),
    flavours: ['Blueberry', 'Mixed berry'],
    inStock: true,
  },
  {
    id: 'pineapple-fresh-cream',
    name: 'Pineapple Fresh Cream',
    category: 'cakes',
    price: 549,
    image: photo('1628505048571-327399c9324c'),
    description:
      'Light vanilla sponge soaked in pineapple syrup, layered with fresh cream and juicy pineapple bits. A timeless favourite.',
    rating: 4.3,
    tags: ['eggless'],
    sizes: cakeSizes(549),
    flavours: ['Classic', 'Less sweet'],
    inStock: true,
  },
  {
    id: 'black-forest',
    name: 'Black Forest',
    category: 'cakes',
    price: 599,
    image: photo('1606890737304-57a1ca8a5b62'),
    description:
      'Chocolate sponge soaked in cherry syrup, whipped cream, dark cherries and chocolate shavings — the German classic, done right.',
    rating: 4.6,
    tags: ['bestseller'],
    sizes: cakeSizes(599),
    flavours: ['Classic', 'Extra cherry'],
    inStock: true,
  },
  {
    id: 'rasmalai-fusion',
    name: 'Rasmalai Fusion',
    category: 'cakes',
    price: 849,
    image: photo('1633436374833-b4a843746560'),
    description:
      'Saffron-cardamom sponge soaked in rasmalai milk, layered with chenna cream and finished with pistachio and rose petals.',
    rating: 4.8,
    tags: ['new', 'eggless'],
    sizes: cakeSizes(849),
    flavours: ['Saffron', 'Rose & saffron'],
    inStock: true,
  },
  {
    id: 'lotus-biscoff',
    name: 'Lotus Biscoff',
    category: 'cakes',
    price: 899,
    image: photo('1771220433638-173b9579d199'),
    description:
      'Brown-sugar sponge with Biscoff spread, cookie-butter buttercream, a caramel drip and whole Lotus biscuits on top.',
    rating: 4.7,
    tags: ['new'],
    sizes: cakeSizes(899),
    flavours: ['Classic', 'Salted caramel'],
    inStock: true,
  },
  {
    id: 'mango-mousse',
    name: 'Mango Mousse',
    category: 'cakes',
    price: 749,
    image: photo('1688458297155-228a3b1e5b49'),
    description:
      'Airy Alphonso mango mousse on a vanilla sponge, topped with mango glaze and fresh mango cubes. Seasonal and eggless.',
    rating: 4.5,
    tags: ['eggless'],
    sizes: cakeSizes(749),
    flavours: ['Alphonso', 'Mango passionfruit'],
    inStock: true,
  },
];

export const FEATURED_PRODUCT_ID = 'belgian-chocolate-truffle';
