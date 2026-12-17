import type { CartItem, Order, OrderStatus, Product } from '@/types';
import { sb } from '@/lib/supabase';
import { productService } from '../productService';
import { demoStatus, type OrderApi } from '../orderTypes';

/**
 * Orders in Supabase (table public.orders, schema in supabase/schema.sql).
 * The browser never writes orders: it calls the place_order database
 * function, which re-prices everything from the products and coupons tables.
 */

interface ItemSnapshot {
  productId: string;
  name: string;
  category: Product['category'];
  unitPrice: number;
  quantity: number;
  size: string | null;
  flavour: string | null;
  message: string | null;
}

interface OrderRow {
  id: string;
  items: ItemSnapshot[];
  address: Order['address'] & { line2: string | null };
  delivery_date: string;
  delivery_slot: string;
  subtotal: number;
  discount: number;
  delivery_fee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  payment_method: Order['paymentMethod'];
  created_at: string;
}

/** Rebuilds a CartItem from the stored snapshot, priced as it was when ordered. */
function toCartItem(s: ItemSnapshot): CartItem {
  const current = productService.peek(s.productId);
  const product: Product = {
    ...(current ?? { id: s.productId, image: '', description: '', rating: 0, tags: [], inStock: false }),
    name: s.name,
    category: s.category,
    // The snapshot's unit price already includes the size; keeps lineTotal() exact.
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

function toOrder(r: OrderRow): Order {
  const createdAt = new Date(r.created_at).toISOString();
  return {
    id: r.id,
    items: r.items.map(toCartItem),
    address: { ...r.address, line2: r.address.line2 ?? undefined },
    deliveryDate: r.delivery_date,
    deliverySlot: r.delivery_slot,
    paymentMethod: r.payment_method,
    subtotal: r.subtotal,
    deliveryFee: r.delivery_fee,
    tax: r.tax,
    discount: r.discount,
    total: r.total,
    status: demoStatus(createdAt, r.status),
    createdAt,
  };
}

const COLUMNS =
  'id, items, address, delivery_date, delivery_slot, subtotal, discount, delivery_fee, tax, total, status, payment_method, created_at';

function friendly(err: { message: string }): Error {
  if (/fetch|network/i.test(err.message)) return new Error('Can’t reach the server. Check your connection and try again.');
  return new Error(err.message);
}

export const supabaseOrders: OrderApi = {
  async create(_userId, input) {
    const { data: id, error } = await sb().rpc('place_order', {
      p_items: input.items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        size: i.size ?? null,
        flavour: i.flavour ?? null,
        message: i.message ?? null,
      })),
      p_address: input.address,
      p_delivery_date: input.deliveryDate,
      p_delivery_slot: input.deliverySlot,
      p_payment_method: input.paymentMethod,
      p_coupon_code: input.couponCode ?? null,
    });
    if (error) throw friendly(error);
    const order = await supabaseOrders.get(_userId, id as string);
    if (!order) throw new Error('Your order was placed but could not be loaded. Check My Orders.');
    return order;
  },

  async list(userId) {
    const { data, error } = await sb()
      .from('orders')
      .select(COLUMNS)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw friendly(error);
    return (data as OrderRow[]).map(toOrder);
  },

  async get(_userId, id) {
    // Row-level security only returns the signed-in user's own orders.
    const { data, error } = await sb().from('orders').select(COLUMNS).eq('id', id).maybeSingle();
    if (error) throw friendly(error);
    return data ? toOrder(data as OrderRow) : null;
  },
};
