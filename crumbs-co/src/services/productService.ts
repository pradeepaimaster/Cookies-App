import type { Product } from '@/types';
import { FEATURED_PRODUCT_ID, products as localProducts } from '@/data/products';
import { cakeArt, cookieArt } from '@/assets/art';
import { sb, supabaseEnabled } from '@/lib/supabase';
import { fakeDelay } from '@/lib/utils';

/**
 * Product catalogue. Pages and components use this, never `data/` directly.
 *
 * - With Supabase configured: products come from the `products` table, so
 *   price, stock and text changes made in the Supabase dashboard show up in
 *   the app. Pictures are drawn in code (assets/art.ts): matched by product
 *   id from data/products.ts, or a generic cookie/cake picture for products
 *   that only exist in the database.
 * - Without Supabase: the local list in data/products.ts (the demo backend).
 */

const localById = new Map(localProducts.map((p) => [p.id, p]));

let genericArt: Record<Product['category'], string> | null = null;
function fallbackImage(category: Product['category']): string {
  genericArt ??= {
    cookies: cookieArt({ bg: '#F6E7D4', base: '#DDA867', edge: '#C78D4E', chip: '#4A2C2A' }),
    cakes: cakeArt({ bg: '#F3E6DA', sponge: '#E9C99A', frosting: '#FFF8F0', layer: '#C98B6B', topping: 'rosettes', toppingColor: '#D98C8C' }),
  };
  return genericArt[category];
}

interface ProductRow {
  id: string;
  name: string;
  category: Product['category'];
  price: number;
  sizes: Product['sizes'] | null;
  flavours: string[] | null;
  description: string;
  rating: number;
  tags: Product['tags'];
  in_stock: boolean;
}

function toProduct(r: ProductRow): Product {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    price: r.price,
    image: localById.get(r.id)?.image ?? fallbackImage(r.category),
    description: r.description,
    rating: Number(r.rating),
    tags: r.tags ?? [],
    sizes: r.sizes?.length ? r.sizes : undefined,
    flavours: r.flavours?.length ? r.flavours : undefined,
    inStock: r.in_stock,
  };
}

/** Latest catalogue we know about. Starts as the local list so pages can render instantly. */
let cache = new Map(localById);
let loadedAt = 0;
let inflight: Promise<Product[]> | null = null;
const FRESH_MS = 30_000;
const listeners = new Set<(byId: Map<string, Product>) => void>();

async function fetchFromDatabase(): Promise<Product[]> {
  inflight ??= (async () => {
    try {
      const { data, error } = await sb()
        .from('products')
        .select('id, name, category, price, sizes, flavours, description, rating, tags, in_stock');
      if (error) throw new Error(error.message);
      const list = (data as ProductRow[]).map(toProduct);
      cache = new Map(list.map((p) => [p.id, p]));
      loadedAt = Date.now();
      listeners.forEach((l) => l(cache));
      return list;
    } catch (err) {
      // Keep the shop usable: show the last known (or built-in) catalogue.
      console.warn('Could not load products from Supabase; showing the built-in catalogue.', err);
      return [...cache.values()];
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

async function all(): Promise<Product[]> {
  if (!supabaseEnabled) {
    await fakeDelay();
    return localProducts;
  }
  if (Date.now() - loadedAt < FRESH_MS) return [...cache.values()];
  return fetchFromDatabase();
}

/** "Popular" order: bestsellers first, then by rating. */
const popularity = (p: Product) => (p.tags.includes('bestseller') ? 10 : 0) + p.rating;

export const productService = {
  async list(): Promise<Product[]> {
    return [...(await all())].sort((a, b) => popularity(b) - popularity(a));
  },

  async get(id: string): Promise<Product | null> {
    return (await all()).find((p) => p.id === id) ?? null;
  },

  /** Synchronous lookup of an already-known product (lets the detail page render instantly for the shared-image transition). */
  peek(id: string | undefined): Product | null {
    return id ? (cache.get(id) ?? null) : null;
  },

  async featured(): Promise<Product> {
    const list = await all();
    return list.find((p) => p.id === FEATURED_PRODUCT_ID) ?? list[0];
  },

  async related(id: string, limit = 4): Promise<Product[]> {
    const list = await all();
    const p = list.find((x) => x.id === id);
    const same = list.filter((x) => x.id !== id && x.category === p?.category && x.inStock);
    const others = list.filter((x) => x.id !== id && x.category !== p?.category && x.inStock);
    return [...same.sort((a, b) => b.rating - a.rating), ...others].slice(0, limit);
  },

  /** Called with the fresh catalogue each time it's loaded from the database. Returns an unsubscribe. */
  onCatalogue(cb: (byId: Map<string, Product>) => void): () => void {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },

  /** Load the catalogue now (e.g. at startup, so a saved cart gets today's prices). */
  async refresh(): Promise<void> {
    if (supabaseEnabled) await fetchFromDatabase();
  },

  popularity,
};
