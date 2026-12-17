import { firebaseEnabled } from '@/lib/firebase';
import { COUPONS, type Coupon } from '@/lib/pricing';
import { fakeDelay } from '@/lib/utils';
import { firebaseOrders } from './firebase/orderFirebase';
import { mockOrders } from './mock/orderMock';

export type { NewOrder } from './orderTypes';

const backend = firebaseEnabled ? firebaseOrders : mockOrders;

export const orderService = {
  ...backend,

  /**
   * Coupon preview for the cart. With Firebase, placeOrder re-checks the code
   * against the server-only `coupons` collection, so this list is never trusted.
   */
  async validateCoupon(code: string): Promise<Coupon | null> {
    await fakeDelay(300, 500);
    return COUPONS[code.trim().toUpperCase()] ?? null;
  },
};
