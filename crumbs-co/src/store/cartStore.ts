import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

export type NewCartItem = Omit<CartItem, 'id'>;

/** Cart line id = productId + size + flavour (spec §6). */
export function cartItemId(i: Pick<CartItem, 'product' | 'size' | 'flavour'>) {
  return [i.product.id, i.size ?? '', i.flavour ?? ''].join('|');
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  // UI state (not persisted)
  drawerOpen: boolean;
  /** Drawer was opened by an add-to-cart and should close itself after 2s. */
  drawerAuto: boolean;
  /** How the drawer was opened — an auto-opened drawer doesn't steal keyboard focus. */
  drawerOpenedByAdd: boolean;
  /** Increments whenever something lands in the cart, to bounce the icon. */
  bump: number;

  addItem: (item: NewCartItem) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  applyCoupon: (code: string | null) => void;
  openDrawer: (auto?: boolean) => void;
  closeDrawer: () => void;
  cancelAutoClose: () => void;
  bumpCart: () => void;
  /** Swap in the latest catalogue (price, stock, sizes) for products already in the cart. */
  refreshProducts: (byId: Map<string, Product>) => void;
}

const MAX_QTY = 20;

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      couponCode: null,
      drawerOpen: false,
      drawerAuto: false,
      drawerOpenedByAdd: false,
      bump: 0,

      addItem: (input) =>
        set((s) => {
          const id = cartItemId(input);
          const existing = s.items.find((i) => i.id === id);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.id === id
                  ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + input.quantity), message: input.message || i.message }
                  : i,
              ),
            };
          }
          return { items: [...s.items, { ...input, id }] };
        }),

      removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

      setQuantity: (id, quantity) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : i)),
        })),

      clear: () => set({ items: [], couponCode: null }),
      applyCoupon: (couponCode) => set({ couponCode }),
      openDrawer: (auto = false) =>
        set((s) => ({
          drawerOpen: true,
          drawerAuto: auto,
          // keep the original mode if the drawer is already open
          drawerOpenedByAdd: s.drawerOpen ? s.drawerOpenedByAdd : auto,
        })),
      closeDrawer: () => set({ drawerOpen: false, drawerAuto: false }),
      cancelAutoClose: () => set({ drawerAuto: false }),
      bumpCart: () => set((s) => ({ bump: s.bump + 1 })),
      refreshProducts: (byId) =>
        set((s) => ({
          // Products that no longer exist keep their old details; checkout will report them.
          items: s.items.map((i) => {
            const fresh = byId.get(i.product.id);
            return fresh ? { ...i, product: fresh } : i;
          }),
        })),
    }),
    {
      name: 'crumbs.cart',
      partialize: (s) => ({ items: s.items, couponCode: s.couponCode }),
    },
  ),
);

export const selectCartCount = (s: CartState) => s.items.reduce((n, i) => n + i.quantity, 0);
