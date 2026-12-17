import type { Order, OrderStatus } from '@/types';
import { fakeDelay, generateOrderId } from '@/lib/utils';
import { COUPONS, type Coupon } from '@/lib/pricing';

/**
 * Mock order API, stored in localStorage per user.
 * Later: POST /orders, GET /orders, GET /orders/:id.
 */
const KEY = 'crumbs.orders';

type OrderDB = Record<string, Order[]>;

function read(): OrderDB {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as OrderDB;
  } catch {
    return {};
  }
}
function write(db: OrderDB) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

/** Mock tracking: status advances with time since the order was placed. */
function liveStatus(order: Order): OrderStatus {
  const mins = (Date.now() - new Date(order.createdAt).getTime()) / 60000;
  if (mins < 2) return 'placed';
  if (mins < 15) return 'baking';
  if (mins < 45) return 'out_for_delivery';
  return 'delivered';
}

const withStatus = (o: Order): Order => ({ ...o, status: liveStatus(o) });

export type NewOrder = Omit<Order, 'id' | 'status' | 'createdAt'>;

export const orderService = {
  async create(userId: string, input: NewOrder): Promise<Order> {
    await fakeDelay();
    const db = read();
    const existing = new Set(Object.values(db).flat().map((o) => o.id));
    let id = generateOrderId();
    while (existing.has(id)) id = generateOrderId();
    const order: Order = { ...input, id, status: 'placed', createdAt: new Date().toISOString() };
    db[userId] = [order, ...(db[userId] ?? [])];
    write(db);
    return order;
  },

  async list(userId: string): Promise<Order[]> {
    await fakeDelay();
    return (read()[userId] ?? [])
      .map(withStatus)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async get(userId: string, id: string): Promise<Order | null> {
    await fakeDelay();
    const o = (read()[userId] ?? []).find((x) => x.id === id);
    return o ? withStatus(o) : null;
  },

  async validateCoupon(code: string): Promise<Coupon | null> {
    await fakeDelay(300, 500);
    return COUPONS[code.trim().toUpperCase()] ?? null;
  },
};
