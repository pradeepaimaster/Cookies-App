import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { setGlobalOptions } from 'firebase-functions/v2';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { computeTotals, DELIVERY_SLOTS, istDate, type CouponDoc } from './pricing.js';

initializeApp();
const db = getFirestore();

// Mumbai. Must match VITE_FIREBASE_FUNCTIONS_REGION / FUNCTIONS_REGION in the web app.
setGlobalOptions({ region: 'asia-south1', maxInstances: 10 });

type PaymentMethod = 'card' | 'upi' | 'cod';

interface ProductDoc {
  name: string;
  category: 'cookies' | 'cakes';
  price: number;
  inStock: boolean;
  sizes?: { label: string; priceDelta: number }[];
  flavours?: string[];
}

interface PlaceOrderRequest {
  items: { productId: string; quantity: number; size?: string; flavour?: string; message?: string }[];
  address: Record<string, unknown>;
  deliveryDate: string;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  couponCode: string | null;
}

const bad = (msg: string): never => {
  throw new HttpsError('invalid-argument', msg);
};

function str(v: unknown, field: string, max: number, required = true): string | undefined {
  if (v === undefined || v === null || v === '') {
    if (required) bad(`${field} is required.`);
    return undefined;
  }
  if (typeof v !== 'string' || v.length > max) bad(`${field} is invalid.`);
  return (v as string).trim();
}

function cleanAddress(a: Record<string, unknown>) {
  if (!a || typeof a !== 'object') bad('Address is required.');
  const address = {
    fullName: str(a.fullName, 'Full name', 80)!,
    phone: str(a.phone, 'Phone', 15)!,
    line1: str(a.line1, 'Address line 1', 120)!,
    line2: str(a.line2, 'Address line 2', 120, false) ?? null,
    city: str(a.city, 'City', 60)!,
    state: str(a.state, 'State', 60)!,
    pincode: str(a.pincode, 'Pincode', 6)!,
  };
  if (!/^\d{6}$/.test(address.pincode)) bad('Pincode must be 6 digits.');
  if (!/^\+?\d[\d\s-]{8,13}$/.test(address.phone)) bad('Phone number is invalid.');
  return address;
}

function newOrderId(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `CC-${new Date().getFullYear()}-${n}`;
}

/**
 * placeOrder: the only way an order is created. Re-prices every line from
 * `products/{id}`, applies the coupon from `coupons/{code}`, and writes
 * `orders/{orderId}`. Client-sent prices and totals are ignored.
 */
export const placeOrder = onCall<PlaceOrderRequest>(async (req) => {
  const uid = req.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Please log in to place an order.');
  const data = req.data;

  // ── Items ──
  if (!Array.isArray(data.items) || data.items.length === 0) bad('Your cart is empty.');
  if (data.items.length > 50) bad('Too many items in one order.');

  const ids = [...new Set(data.items.map((i) => String(i.productId)))];
  const snaps = await db.getAll(...ids.map((id) => db.collection('products').doc(id)));
  const products = new Map(snaps.filter((s) => s.exists).map((s) => [s.id, s.data() as ProductDoc]));

  const items = data.items.map((i) => {
    const p = products.get(String(i.productId));
    if (!p) bad('An item in your cart is no longer available.');
    const product = p!;
    if (!product.inStock) bad(`${product.name} is sold out.`);
    if (!Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 20) bad('Quantity must be between 1 and 20.');

    let unitPrice = product.price;
    let size: string | null = null;
    if (product.sizes?.length) {
      const s = product.sizes.find((x) => x.label === i.size) ?? (i.size ? undefined : product.sizes[0]);
      if (!s) bad(`Choose a valid size for ${product.name}.`);
      size = s!.label;
      unitPrice += s!.priceDelta;
    }
    let flavour: string | null = null;
    if (i.flavour) {
      if (!product.flavours?.includes(i.flavour)) bad(`Choose a valid flavour for ${product.name}.`);
      flavour = i.flavour;
    }
    const message = product.category === 'cakes' ? (str(i.message, 'Cake message', 40, false) ?? null) : null;

    return {
      productId: String(i.productId),
      name: product.name,
      category: product.category,
      unitPrice,
      quantity: i.quantity,
      size,
      flavour,
      message,
      lineTotal: unitPrice * i.quantity,
    };
  });

  // ── Delivery ──
  const address = cleanAddress(data.address);
  if (typeof data.deliveryDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.deliveryDate)) bad('Choose a delivery date.');
  if (data.deliveryDate < istDate(0) || data.deliveryDate > istDate(6)) bad('Delivery date must be within the next 7 days.');
  if (!DELIVERY_SLOTS.includes(data.deliverySlot)) bad('Choose a delivery slot.');

  // ── Payment method ──
  if (!['card', 'upi', 'cod'].includes(data.paymentMethod)) bad('Choose a payment method.');

  // ── Coupon ──
  let coupon: CouponDoc | null = null;
  const couponCode = data.couponCode ? String(data.couponCode).trim().toUpperCase().slice(0, 20) : null;
  if (couponCode) {
    const c = await db.collection('coupons').doc(couponCode).get();
    const doc = c.data() as CouponDoc | undefined;
    if (!doc?.active) bad(`Coupon ${couponCode} is not valid.`);
    coupon = doc!;
  }

  const totals = computeTotals(items, coupon);
  const now = Timestamp.now();
  const order = {
    userId: uid,
    items,
    address,
    deliveryDate: data.deliveryDate,
    deliverySlot: data.deliverySlot,
    couponCode: coupon ? couponCode : null,
    totals,
    currency: 'INR',
    status: 'placed',
    statusHistory: [{ status: 'placed', at: now }],
    payment: {
      method: data.paymentMethod,
      // Real verification arrives with the payment gateway (step 4). Until
      // then card/UPI payments are the UI demo and are marked unverified.
      status: data.paymentMethod === 'cod' ? 'cod_pending' : 'demo_unverified',
      gatewayOrderId: null,
      gatewayPaymentId: null,
    },
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  // create() fails if the id is taken, so retry with a fresh one.
  for (let attempt = 0; attempt < 5; attempt++) {
    const orderId = newOrderId();
    try {
      await db.collection('orders').doc(orderId).create(order);
      return { orderId };
    } catch (err) {
      if ((err as { code?: number }).code !== 6 /* ALREADY_EXISTS */) throw err;
    }
  }
  throw new HttpsError('internal', 'Could not create the order. Please try again.');
});
