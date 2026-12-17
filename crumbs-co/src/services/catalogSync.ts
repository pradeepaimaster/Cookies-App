import { useCartStore } from '@/store/cartStore';
import { productService } from './productService';

/**
 * Keeps the saved cart in step with the catalogue: whenever products are
 * loaded from the database, cart lines get the current price and stock, so
 * the cart never shows a different price from what place_order charges.
 * Call once at startup. With the demo backend nothing is loaded, so it's a no-op.
 */
export function startCatalogSync(): () => void {
  const stop = productService.onCatalogue((byId) => useCartStore.getState().refreshProducts(byId));
  void productService.refresh();
  return stop;
}
