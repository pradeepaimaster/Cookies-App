import { supabaseEnabled } from '@/lib/supabase';
import { COUPONS, type Coupon } from '@/lib/pricing';
import { fakeDelay } from '@/lib/utils';
import { supabaseOrders } from './supabase/orderSupabase';
import { mockOrders } from './mock/orderMock';

export type { NewOrder } from './orderTypes';

const backend = supabaseEnabled ? supabaseOrders : mockOrders;

export const orderService = {
  ...backend,

  /**
   * Coupon preview for the cart. With Supabase, place_order re-checks the code
   * against the coupons table (which the browser can't read), so this list is never trusted.
   */
  async validateCoupon(code: string): Promise<Coupon | null> {
    await fakeDelay(300, 500);
    return COUPONS[code.trim().toUpperCase()] ?? null;
  },
};
