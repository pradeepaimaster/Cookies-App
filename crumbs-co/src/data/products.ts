import type { Product } from '@/types';
import { biscottiArt, cakeArt, cookieArt } from '@/assets/art';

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
    image: cookieArt({ bg: '#F6E7D4', base: '#DDA867', edge: '#C78D4E', chip: '#4A2C2A' }),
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
    image: cookieArt({ bg: '#EEDFD3', base: '#5B3A29', edge: '#4A2C20', chip: '#24130B' }),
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
    image: cookieArt({ bg: '#F3EAD8', base: '#CFA36B', edge: '#B98A52', chip: '#6B2E3A', extra: 'oats', accent: '#EBD5A8' }),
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
    image: cookieArt({ bg: '#F8E3E0', base: '#A3333D', edge: '#8C2832', chip: '#FFF8F0', extra: 'crinkle' }),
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
    image: cookieArt({ bg: '#F5E9D6', base: '#D9A45E', edge: '#C08A45', chip: '#7A4A22', extra: 'nuts', accent: '#F2D49B' }),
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
    image: cookieArt({ bg: '#EAF0E1', base: '#A3B97F', edge: '#8CA466', chip: '#FFF8E7' }),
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
    image: cookieArt({ bg: '#F4E4D2', base: '#C98B4F', edge: '#B0753C', chip: '#3B2314', extra: 'stuffed', accent: '#5A3420' }),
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
    image: biscottiArt({ bg: '#F6ECDD', base: '#D8AD72', crumb: '#E9C892', nut: '#A8703D' }),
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
    image: cakeArt({ bg: '#EFE2D6', sponge: '#4A2C2A', frosting: '#3B2314', layer: '#7A4E36', drip: '#2E1A10', topping: 'shavings', toppingColor: '#8A5A3C' }),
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
    image: cakeArt({ bg: '#F7E4E2', sponge: '#A3333D', frosting: '#FFF6EE', layer: '#FFF6EE', topping: 'crumbs', toppingColor: '#A3333D' }),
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
    image: cakeArt({ bg: '#E9E6F2', sponge: '#FFF3DC', frosting: '#5B4B8A', crust: '#C9995F', topping: 'berries', toppingColor: '#3D3A7A' }),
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
    image: cakeArt({ bg: '#FBF1D9', sponge: '#F3E1B0', frosting: '#FFFDF7', layer: '#F6C744', topping: 'cherries', toppingColor: '#D7263D' }),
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
    image: cakeArt({ bg: '#EEE1DA', sponge: '#4A2C2A', frosting: '#FFFDF7', layer: '#FFFDF7', topping: 'cherries', toppingColor: '#8E1B2C' }),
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
    image: cakeArt({ bg: '#FAF0DA', sponge: '#F5E6C4', frosting: '#FFF4D6', layer: '#F2C14E', topping: 'pistachio', toppingColor: '#93B45A' }),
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
    image: cakeArt({ bg: '#F5E8D8', sponge: '#E3C08F', frosting: '#F3E2C7', layer: '#B8743A', drip: '#B8743A', topping: 'cookie', toppingColor: '#C8834A' }),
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
    image: cakeArt({ bg: '#FFF1D6', sponge: '#FFD27A', frosting: '#FFB830', layer: '#FFF1C9', topping: 'cubes', toppingColor: '#FF9F1C' }),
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
