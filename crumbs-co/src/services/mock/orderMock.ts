import type { Order } from '@/types';
import { fakeDelay, generateOrderId } from '@/lib/utils';
import { demoStatus, type OrderApi } from '../orderTypes';

/** Mock order API, used when Supabase isn't configured. Stored in localStorage per user. */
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

const withStatus = (o: Order): Order => ({ ...o, status: demoStatus(o.createdAt) });

export const mockOrders: OrderApi = {
  async create(userId, { couponCode: _coupon, ...input }) {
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

  async list(userId) {
    await fakeDelay();
    return (read()[userId] ?? []).map(withStatus).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async get(userId, id) {
    await fakeDelay();
    const o = (read()[userId] ?? []).find((x) => x.id === id);
    return o ? withStatus(o) : null;
  },
};
