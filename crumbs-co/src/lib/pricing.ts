import type { CartItem } from '@/types';

export const DELIVERY_FEE = 49;
export const FREE_DELIVERY_ABOVE = 999;
export const GST_RATE = 0.05;

export type Coupon =
  | { code: 'SWEET10'; label: string; kind: 'percent'; value: number }
  | { code: 'FREEDEL'; label: string; kind: 'free_delivery' };

export const COUPONS: Record<string, Coupon> = {
  SWEET10: { code: 'SWEET10', label: '10% off your order', kind: 'percent', value: 10 },
  FREEDEL: { code: 'FREEDEL', label: 'Free delivery', kind: 'free_delivery' },
};

/** Price of one unit of a cart line, including the chosen cake size. */
export function unitPrice(item: Pick<CartItem, 'product' | 'size'>): number {
  const delta = item.product.sizes?.find((s) => s.label === item.size)?.priceDelta ?? 0;
  return item.product.price + delta;
}

export function lineTotal(item: CartItem): number {
  return unitPrice(item) * item.quantity;
}

export interface Totals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  itemCount: number;
}

/**
 * Subtotal − discount + delivery (₹49, free above ₹999 or with FREEDEL) + 5% GST.
 * GST is charged on the discounted subtotal.
 */
export function computeTotals(items: CartItem[], couponCode?: string | null): Totals {
  const coupon = couponCode ? COUPONS[couponCode] : undefined;
  const subtotal = items.reduce((sum, i) => sum + lineTotal(i), 0);
  const itemCount = items.reduce((n, i) => n + i.quantity, 0);
  const discount = coupon?.kind === 'percent' ? Math.round((subtotal * coupon.value) / 100) : 0;
  const deliveryFee =
    subtotal === 0 || subtotal > FREE_DELIVERY_ABOVE || coupon?.kind === 'free_delivery' ? 0 : DELIVERY_FEE;
  const tax = Math.round((subtotal - discount) * GST_RATE);
  const total = subtotal - discount + deliveryFee + tax;
  return { subtotal, discount, deliveryFee, tax, total, itemCount };
}

/** Delivery dates: today + next 6 days, as YYYY-MM-DD (local time). */
export function deliveryDates(from = new Date()): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    return toISODate(d);
  });
}

export function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(s: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return parseISODate(s).toLocaleDateString('en-IN', opts);
}

export const DELIVERY_SLOTS = [
  { id: '10-12', label: '10 AM – 12 PM', startHour: 10 },
  { id: '12-15', label: '12 PM – 3 PM', startHour: 12 },
  { id: '15-18', label: '3 PM – 6 PM', startHour: 15 },
  { id: '18-21', label: '6 PM – 9 PM', startHour: 18 },
] as const;

/** A same-day slot needs at least 2 hours of baking time. */
export function isSlotAvailable(date: string, startHour: number, now = new Date()): boolean {
  if (date !== toISODate(now)) return true;
  return now.getHours() + 2 <= startHour;
}
