import type { Product } from '@/types';
import { FEATURED_PRODUCT_ID, products } from '@/data/products';
import { fakeDelay } from '@/lib/utils';

/**
 * Mock product API. Later: GET /products, GET /products/:id.
 * Pages and components use this — never `data/` directly.
 */
const byId = new Map(products.map((p) => [p.id, p]));

/** "Popular" order: bestsellers first, then by rating. */
const popularity = (p: Product) => (p.tags.includes('bestseller') ? 10 : 0) + p.rating;

export const productService = {
  async list(): Promise<Product[]> {
    await fakeDelay();
    return [...products].sort((a, b) => popularity(b) - popularity(a));
  },

  async get(id: string): Promise<Product | null> {
    await fakeDelay();
    return byId.get(id) ?? null;
  },

  /** Synchronous lookup of an already-known product (lets the detail page render instantly for the shared-image transition). */
  peek(id: string | undefined): Product | null {
    return id ? (byId.get(id) ?? null) : null;
  },

  async featured(): Promise<Product> {
    await fakeDelay();
    return byId.get(FEATURED_PRODUCT_ID)!;
  },

  async related(id: string, limit = 4): Promise<Product[]> {
    await fakeDelay();
    const p = byId.get(id);
    const same = products.filter((x) => x.id !== id && x.category === p?.category && x.inStock);
    const others = products.filter((x) => x.id !== id && x.category !== p?.category && x.inStock);
    return [...same.sort((a, b) => b.rating - a.rating), ...others].slice(0, limit);
  },

  popularity,
};
