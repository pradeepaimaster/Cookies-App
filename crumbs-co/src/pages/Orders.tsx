import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import type { Order, OrderStatus } from '@/types';
import { orderService } from '@/services/orderService';
import { useAuthStore } from '@/store/authStore';
import { formatDate } from '@/lib/pricing';
import { formatPrice } from '@/lib/utils';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { StatusBadge, statusMeta } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { EmptyBox } from '@/components/illustrations';
import { buttonClasses, Button } from '@/components/ui/Button';

type Filter = 'all' | OrderStatus;

function OrderCard({ order }: { order: Order }) {
  const count = order.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <Link
      to={`/orders/${order.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-shadow hover:shadow-lg sm:p-5"
    >
      <div className="flex -space-x-3">
        {order.items.slice(0, 3).map((i) => (
          <img key={i.id} src={i.product.image} alt="" className="h-12 w-12 rounded-full border-2 border-surface object-cover sm:h-14 sm:w-14" />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-mono text-sm font-semibold">{order.id}</p>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 truncate text-sm text-muted">
          {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {count}{' '}
          {count === 1 ? 'item' : 'items'} · Delivery {formatDate(order.deliveryDate)}
        </p>
      </div>
      <div className="text-right">
        <p className="font-semibold tabular-nums">{formatPrice(order.total)}</p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1" aria-hidden />
    </Link>
  );
}

export default function Orders() {
  const user = useAuthStore((s) => s.user)!;
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    let alive = true;
    orderService
      .list(user.id)
      .then((o) => alive && setOrders(o))
      .catch((err: Error) => {
        if (!alive) return;
        toast.error('Couldn’t load your orders', { description: err.message });
        setOrders([]);
      });
    return () => {
      alive = false;
    };
  }, [user.id]);

  const visible = useMemo(() => orders?.filter((o) => filter === 'all' || o.status === filter) ?? null, [orders, filter]);
  const countFor = (f: Filter) => orders?.filter((o) => f === 'all' || o.status === f).length;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-4 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold sm:text-5xl">My orders</h1>

      {orders && orders.length === 0 ? (
        <EmptyState
          illustration={<EmptyBox className="w-full" />}
          title="No orders yet"
          message="When you order something delicious, it’ll show up here."
          action={
            <Link to="/" className={buttonClasses('primary', 'lg')}>
              Browse treats
            </Link>
          }
        />
      ) : (
        <>
          <SegmentedTabs<Filter>
            ariaLabel="Filter orders by status"
            layoutId="orders-filter"
            value={filter}
            onChange={setFilter}
            size="sm"
            className="mb-6"
            options={(['all', 'placed', 'baking', 'out_for_delivery', 'delivered'] as Filter[]).map((f) => ({
              value: f,
              label: f === 'all' ? 'All' : statusMeta[f].label,
              count: countFor(f),
            }))}
          />
          {!visible ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-24 rounded-2xl" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-10 text-center">
              <p className="text-muted">No orders with this status.</p>
              <Button variant="ghost" className="mt-3" onClick={() => setFilter('all')}>
                Show all orders
              </Button>
            </div>
          ) : (
            <motion.ul key={filter} className="space-y-3">
              <AnimatePresence>
                {visible.map((o, i) => (
                  <motion.li
                    key={o.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.35, delay: i * 0.06 } }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  >
                    <OrderCard order={o} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </>
      )}
    </div>
  );
}
