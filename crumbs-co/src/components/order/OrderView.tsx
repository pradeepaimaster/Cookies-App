import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Banknote, CalendarDays, Check, Copy, CreditCard, MapPin, Smartphone } from 'lucide-react';
import { toast } from 'sonner';
import type { Order, PaymentMethod } from '@/types';
import { formatDate, lineTotal } from '@/lib/pricing';
import { drawPath, fadeUp, sequence } from '@/lib/motion';
import { formatPrice } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { CartItemOptions } from '@/components/cart/CartItem';
import { StatusTracker } from './StatusTracker';
import { Confetti } from './Confetti';

const paymentLabel: Record<PaymentMethod, { label: string; icon: typeof CreditCard }> = {
  card: { label: 'Card', icon: CreditCard },
  upi: { label: 'UPI', icon: Smartphone },
  cod: { label: 'Cash on delivery', icon: Banknote },
};

function AnimatedCheck() {
  return (
    <div className="relative mx-auto h-24 w-24">
      <motion.div
        className="absolute inset-0 rounded-full bg-mint"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      />
      <svg viewBox="0 0 52 52" className="relative h-24 w-24" aria-hidden>
        <motion.path
          d="M14 27 l8 8 l16 -18"
          fill="none"
          stroke="#FFF8F0"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={drawPath}
          initial="hidden"
          animate="show"
        />
      </svg>
    </div>
  );
}

function CopyId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(id);
          setCopied(true);
          toast.success('Order ID copied');
          setTimeout(() => setCopied(false), 1500);
        } catch {
          toast.error('Couldn’t copy — select the ID manually');
        }
      }}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-sm font-medium transition-colors hover:border-caramel print:border-0 print:p-0"
      aria-label={`Copy order ID ${id}`}
    >
      {id}
      <span className="print:hidden">{copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4 text-muted" />}</span>
    </button>
  );
}

interface Props {
  order: Order;
  celebrate?: boolean;
  actions?: ReactNode;
}

/** Shared layout for the order success page and the order detail page (also the printable invoice). */
export function OrderView({ order, celebrate = false, actions }: Props) {
  const pay = paymentLabel[order.paymentMethod];
  const PayIcon = pay.icon;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-4 sm:px-6">
      {/* Printed invoice header */}
      <div className="mb-8 hidden items-start justify-between border-b border-line pb-4 print:flex">
        <div>
          <p className="font-display text-2xl font-semibold">Crumbs &amp; Co.</p>
          <p className="text-sm">Tax invoice</p>
        </div>
        <div className="text-right text-sm">
          <p>Invoice for order {order.id}</p>
          <p>{new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
      </div>

      <motion.header variants={sequence} initial="hidden" animate="show" className="relative mb-10 text-center print:hidden">
        {celebrate && (
          <>
            <Confetti />
            <AnimatedCheck />
          </>
        )}
        <motion.h1 variants={fadeUp} className="mt-6 text-2xl font-semibold sm:text-5xl">
          {celebrate ? 'Order confirmed!' : 'Order details'}
        </motion.h1>
        <motion.p variants={fadeUp} className="mt-3 text-muted">
          {celebrate ? 'Thank you! Our bakers are already preheating the oven.' : `Placed on ${new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`}
        </motion.p>
        <motion.div variants={fadeUp} className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <CopyId id={order.id} />
          <StatusBadge status={order.status} />
        </motion.div>
      </motion.header>

      <motion.div variants={sequence} initial="hidden" animate="show" className="space-y-6">
        <motion.div variants={fadeUp}>
          <Card className="print:hidden">
            <StatusTracker status={order.status} />
          </Card>
        </motion.div>

        <motion.div variants={fadeUp} className="grid gap-6 sm:grid-cols-2">
          <Card className="space-y-1 text-sm">
            <p className="mb-2 flex items-center gap-2 font-semibold">
              <CalendarDays className="h-4 w-4 text-price" aria-hidden /> Estimated delivery
            </p>
            <p className="text-base font-medium">{formatDate(order.deliveryDate, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <p className="text-muted">{order.deliverySlot}</p>
            <p className="flex items-center gap-2 pt-3 text-muted">
              <PayIcon className="h-4 w-4" aria-hidden /> Paid via {pay.label}
              {order.paymentMethod === 'cod' && ' (due on delivery)'}
            </p>
          </Card>
          <Card className="space-y-1 text-sm">
            <p className="mb-2 flex items-center gap-2 font-semibold">
              <MapPin className="h-4 w-4 text-price" aria-hidden /> Delivering to
            </p>
            <p className="text-base font-medium">{order.address.fullName}</p>
            <p className="text-muted">
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ''}
            </p>
            <p className="text-muted">
              {order.address.city}, {order.address.state} {order.address.pincode}
            </p>
            <p className="text-muted">📞 {order.address.phone}</p>
          </Card>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Card>
            <h2 className="mb-2 text-2xl font-semibold">Items</h2>
            <ul className="divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-4">
                  <img src={i.product.image} alt={i.product.name} className="h-14 w-14 shrink-0 rounded-xl border border-line object-cover print:hidden" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {i.product.name} <span className="text-muted">× {i.quantity}</span>
                    </p>
                    <CartItemOptions item={i} />
                  </div>
                  <span className="font-medium tabular-nums">{formatPrice(lineTotal(i))}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Discount</dt>
                  <dd className="tabular-nums">−{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd className="tabular-nums">{order.deliveryFee ? formatPrice(order.deliveryFee) : 'Free'}</dd>
              </div>
              <div className="flex justify-between">
                <dt>GST (5%)</dt>
                <dd className="tabular-nums">{formatPrice(order.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Card>
        </motion.div>

        {actions && (
          <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-3 pt-2 print:hidden">
            {actions}
          </motion.div>
        )}
        <p className="hidden pt-8 text-center text-sm print:block">Thank you for ordering from Crumbs &amp; Co.!</p>
      </motion.div>
    </div>
  );
}

export function OrderViewSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-8 sm:px-6">
      <div className="mx-auto h-24 w-24 animate-pulse rounded-full bg-line/60" />
      <div className="mx-auto h-10 w-2/3 animate-pulse rounded-xl bg-line/60" />
      <div className="h-28 animate-pulse rounded-2xl bg-line/60" />
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="h-36 animate-pulse rounded-2xl bg-line/60" />
        <div className="h-36 animate-pulse rounded-2xl bg-line/60" />
      </div>
    </div>
  );
}
