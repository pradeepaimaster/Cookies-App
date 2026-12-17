import { clsx, type ClassValue } from 'clsx';

/** Join class names conditionally. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Format a number of rupees, e.g. 1299 → "₹1,299". */
export function formatPrice(amount: number): string {
  return inr.format(Math.round(amount));
}

/** Order id like CC-2026-4821. */
export function generateOrderId(date = new Date()): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `CC-${date.getFullYear()}-${n}`;
}

/** Simple unique id for users, addresses, etc. */
export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Fake network latency between 300 and 800 ms (used by services/). */
export function fakeDelay(min = 300, max = 800): Promise<void> {
  const ms = Math.floor(min + Math.random() * (max - min));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** "Good morning" / "Good afternoon" / "Good evening". */
export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
