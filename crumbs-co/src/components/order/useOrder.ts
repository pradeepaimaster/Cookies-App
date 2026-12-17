import { useEffect, useState } from 'react';
import type { Order } from '@/types';
import { orderService } from '@/services/orderService';
import { useAuthStore } from '@/store/authStore';

/** Loads one of the current user's orders. undefined = loading, null = not found. */
export function useOrder(id: string | undefined) {
  const user = useAuthStore((s) => s.user);
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    if (!user || !id) return;
    orderService
      .get(user.id, id)
      .then((o) => alive && setOrder(o))
      .catch(() => alive && setOrder(null));
    return () => {
      alive = false;
    };
  }, [user, id]);
  return order;
}
