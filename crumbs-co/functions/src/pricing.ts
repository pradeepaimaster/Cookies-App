/**
 * Server-side pricing. Mirrors crumbs-co/src/lib/pricing.ts (keep the two in
 * step): subtotal − discount + delivery (₹49, free above ₹999 or with a
 * free-delivery coupon) + 5% GST on the discounted subtotal.
 */
export const DELIVERY_FEE = 49;
export const FREE_DELIVERY_ABOVE = 999;
export const GST_RATE = 0.05;

export const DELIVERY_SLOTS = ['10 AM – 12 PM', '12 PM – 3 PM', '3 PM – 6 PM', '6 PM – 9 PM'];

export type CouponDoc = { kind: 'percent'; value: number; active: boolean } | { kind: 'free_delivery'; active: boolean };

export interface Totals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  itemCount: number;
}

export function computeTotals(lines: { unitPrice: number; quantity: number }[], coupon: CouponDoc | null): Totals {
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const itemCount = lines.reduce((n, l) => n + l.quantity, 0);
  const discount = coupon?.kind === 'percent' ? Math.round((subtotal * coupon.value) / 100) : 0;
  const deliveryFee =
    subtotal === 0 || subtotal > FREE_DELIVERY_ABOVE || coupon?.kind === 'free_delivery' ? 0 : DELIVERY_FEE;
  const tax = Math.round((subtotal - discount) * GST_RATE);
  return { subtotal, discount, deliveryFee, tax, total: subtotal - discount + deliveryFee + tax, itemCount };
}

/** Today in India (YYYY-MM-DD), plus `days`. */
export function istDate(days = 0, now = new Date()): string {
  const ist = new Date(now.getTime() + 5.5 * 3600_000 + days * 86400_000);
  return ist.toISOString().slice(0, 10);
}
