import type { Order, OrderStatus } from '@/types';

/** What the checkout sends. Totals are a preview: the Supabase place_order function recomputes them server-side. */
export type NewOrder = Omit<Order, 'id' | 'status' | 'createdAt'> & { couponCode?: string | null };

export interface OrderApi {
  create(userId: string, input: NewOrder): Promise<Order>;
  list(userId: string): Promise<Order[]>;
  get(userId: string, id: string): Promise<Order | null>;
}

const STEPS: OrderStatus[] = ['placed', 'baking', 'out_for_delivery', 'delivered'];

/**
 * Demo tracking: status advances with time since the order was placed
 * (baking at 2 min, out for delivery at 15, delivered at 45). Until there is a
 * kitchen/admin tool that writes real statuses, this is shown instead, but it
 * never goes backwards from a status the server has already recorded.
 */
export function demoStatus(createdAt: string, stored: OrderStatus = 'placed'): OrderStatus {
  const mins = (Date.now() - new Date(createdAt).getTime()) / 60000;
  const byTime: OrderStatus = mins < 2 ? 'placed' : mins < 15 ? 'baking' : mins < 45 ? 'out_for_delivery' : 'delivered';
  return STEPS.indexOf(byTime) > STEPS.indexOf(stored) ? byTime : stored;
}
