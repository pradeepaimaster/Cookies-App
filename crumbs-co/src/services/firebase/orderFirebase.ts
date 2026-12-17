import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp as FsTimestamp,
  where,
  type DocumentData,
  type Timestamp,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { FirebaseError } from 'firebase/app';
import type { CartItem, Order, OrderStatus, PaymentMethod, Product } from '@/types';
import { fb, ordersMode } from '@/lib/firebase';
import { computeTotals, lineTotal, unitPrice } from '@/lib/pricing';
import { productService } from '../productService';
import { demoStatus, type NewOrder, type OrderApi } from '../orderTypes';

/**
 * Orders in Firestore (`orders/{orderId}`, schema in FIREBASE.md).
 * The browser never writes orders: it calls the `placeOrder` Cloud Function,
 * which re-prices everything from the `products` and `coupons` collections.
 */

interface PlaceOrderRequest {
  items: { productId: string; quantity: number; size?: string; flavour?: string; message?: string }[];
  address: Order['address'];
  deliveryDate: string;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  couponCode: string | null;
}

interface ItemSnapshot {
  productId: string;
  name: string;
  category: Product['category'];
  unitPrice: number;
  quantity: number;
  size?: string | null;
  flavour?: string | null;
  message?: string | null;
}

/** Rebuilds a CartItem from the stored snapshot, priced as it was when ordered. */
function toCartItem(s: ItemSnapshot): CartItem {
  const current = productService.peek(s.productId);
  const product: Product = {
    ...(current ?? { id: s.productId, image: '', description: '', rating: 0, tags: [], inStock: false }),
    name: s.name,
    category: s.category,
    // The snapshot's unit price already includes the size; keep lineTotal() exact.
    price: s.unitPrice,
    sizes: s.size ? [{ label: s.size, priceDelta: 0 }] : undefined,
  };
  return {
    id: [s.productId, s.size ?? '', s.flavour ?? ''].join('|'),
    product,
    quantity: s.quantity,
    size: s.size ?? undefined,
    flavour: s.flavour ?? undefined,
    message: s.message ?? undefined,
  };
}

function toOrder(id: string, d: DocumentData): Order {
  const createdAt = (d.createdAt as Timestamp | null)?.toDate().toISOString() ?? new Date().toISOString();
  return {
    id,
    items: (d.items as ItemSnapshot[]).map(toCartItem),
    address: d.address,
    deliveryDate: d.deliveryDate,
    deliverySlot: d.deliverySlot,
    paymentMethod: d.payment.method,
    subtotal: d.totals.subtotal,
    deliveryFee: d.totals.deliveryFee,
    tax: d.totals.tax,
    discount: d.totals.discount,
    total: d.totals.total,
    status: demoStatus(createdAt, d.status as OrderStatus),
    createdAt,
  };
}

function friendly(err: unknown): Error {
  if (err instanceof FirebaseError) {
    if (err.code === 'functions/unavailable' || err.code === 'unavailable')
      return new Error('Can’t reach the order server. Check your connection and try again.');
    if (err.code.startsWith('functions/')) return new Error(err.message);
  }
  return err instanceof Error ? err : new Error(String(err));
}

/**
 * Free-plan mode (VITE_ORDERS_MODE=client): the browser prices and writes the
 * order itself, in the same shape placeOrder uses. firestore.rules checks the
 * owner, status, payment and that the totals add up, but can't re-price items.
 */
async function createFromClient(userId: string, input: NewOrder): Promise<string> {
  const { db } = fb();
  const items = input.items.map((i) => ({
    productId: i.product.id,
    name: i.product.name,
    category: i.product.category,
    unitPrice: unitPrice(i),
    quantity: i.quantity,
    size: i.size ?? null,
    flavour: i.flavour ?? null,
    message: i.message ?? null,
    lineTotal: lineTotal(i),
  }));
  const totals = computeTotals(input.items, input.couponCode);
  const order = {
    userId,
    items,
    address: { ...input.address, line2: input.address.line2 || null },
    deliveryDate: input.deliveryDate,
    deliverySlot: input.deliverySlot,
    couponCode: input.couponCode ?? null,
    totals,
    currency: 'INR',
    status: 'placed',
    statusHistory: [{ status: 'placed', at: FsTimestamp.now() }],
    payment: {
      method: input.paymentMethod,
      status: input.paymentMethod === 'cod' ? 'cod_pending' : 'demo_unverified',
      gatewayOrderId: null,
      gatewayPaymentId: null,
    },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  // Writing over an existing id counts as an update, which the rules deny: retry with a new id.
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = `CC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      await setDoc(doc(db, 'orders', id), order);
      return id;
    } catch (err) {
      if (!(err instanceof FirebaseError && err.code === 'permission-denied')) throw err;
      if (attempt === 4) throw new Error('The order was rejected by the server rules. Check that firestore.rules is deployed.');
    }
  }
  throw new Error('Could not create the order. Please try again.');
}

export const firebaseOrders: OrderApi = {
  async create(userId, input) {
    if (ordersMode === 'client') {
      try {
        const id = await createFromClient(userId, input);
        const snap = await getDoc(doc(fb().db, 'orders', id));
        return toOrder(id, snap.data()!);
      } catch (err) {
        throw friendly(err);
      }
    }
    const placeOrder = httpsCallable<PlaceOrderRequest, { orderId: string }>(fb().functions, 'placeOrder');
    try {
      const { data } = await placeOrder({
        items: input.items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          size: i.size,
          flavour: i.flavour,
          message: i.message,
        })),
        address: input.address,
        deliveryDate: input.deliveryDate,
        deliverySlot: input.deliverySlot,
        paymentMethod: input.paymentMethod,
        couponCode: input.couponCode ?? null,
      });
      const snap = await getDoc(doc(fb().db, 'orders', data.orderId));
      if (!snap.exists()) throw new Error('Your order was placed but could not be loaded. Check My Orders.');
      return toOrder(snap.id, snap.data());
    } catch (err) {
      throw friendly(err);
    }
  },

  async list(userId) {
    const q = query(collection(fb().db, 'orders'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => toOrder(d.id, d.data()));
  },

  async get(userId, id) {
    try {
      const snap = await getDoc(doc(fb().db, 'orders', id));
      if (!snap.exists() || snap.data().userId !== userId) return null;
      return toOrder(snap.id, snap.data());
    } catch (err) {
      // Rules deny reads of other users' orders: treat as not found.
      if (err instanceof FirebaseError && err.code === 'permission-denied') return null;
      throw err;
    }
  },
};
