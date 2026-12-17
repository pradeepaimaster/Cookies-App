import { useCallback } from 'react';
import { useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import { useCartStore, type NewCartItem } from '@/store/cartStore';
import { useFlyStore } from '@/store/flyStore';

interface Options {
  /** Element whose position the flying image starts from (usually the product image). */
  sourceEl?: HTMLElement | null;
  /** Open the cart drawer afterwards (auto-closes after 2s). Default true. */
  openDrawer?: boolean;
  silent?: boolean;
}

/**
 * Adds to the cart with the full flourish: image flies to the cart icon,
 * icon bounces, badge pops, then the drawer slides in.
 */
export function useAddToCart() {
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const bumpCart = useCartStore((s) => s.bumpCart);
  const launch = useFlyStore((s) => s.launch);
  const reduce = useReducedMotion();

  return useCallback(
    (item: NewCartItem, { sourceEl, openDrawer: shouldOpen = true, silent }: Options = {}) => {
      if (!item.product.inStock) {
        toast.error(`${item.product.name} is sold out right now.`);
        return;
      }
      addItem(item);
      if (!silent) {
        toast.success(`${item.product.name} added to cart`, { duration: 2000 });
      }
      const target = document.getElementById('cart-icon');
      if (!reduce && sourceEl && target) {
        launch(item.product.image, sourceEl.getBoundingClientRect(), shouldOpen);
      } else {
        bumpCart();
        if (shouldOpen) openDrawer(true);
      }
    },
    [addItem, bumpCart, launch, openDrawer, reduce],
  );
}
