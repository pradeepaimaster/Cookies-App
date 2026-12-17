import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { computeTotals, lineTotal } from '@/lib/pricing';
import { cn, formatPrice } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { CartSummary } from '@/components/cart/CartSummary';
import { CartItemOptions } from '@/components/cart/CartItem';

function SummaryBody() {
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  return (
    <div className="space-y-5">
      <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
        {items.map((i) => (
          <li key={i.id} className="flex gap-3">
            <div className="relative shrink-0">
              <img src={i.product.image} alt="" className="h-14 w-14 rounded-xl border border-line object-cover" />
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-sm text-page">
                {i.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{i.product.name}</p>
              <CartItemOptions item={i} />
            </div>
            <span className="text-sm font-medium tabular-nums">{formatPrice(lineTotal(i))}</span>
          </li>
        ))}
      </ul>
      <CartSummary items={items} couponCode={couponCode} showCoupon />
    </div>
  );
}

/** Sticky on the right on desktop; collapsible panel on mobile. */
export function OrderSummaryPanel() {
  const [open, setOpen] = useState(false);
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const { total } = computeTotals(items, couponCode);

  return (
    <>
      <Card className="hidden h-fit lg:sticky lg:top-24 lg:block">
        <h2 className="mb-5 text-2xl font-semibold">Order summary</h2>
        <SummaryBody />
      </Card>

      <Card padded={false} className="lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-summary"
          className="flex w-full items-center justify-between gap-3 p-5"
        >
          <span className="font-medium">{open ? 'Hide' : 'Show'} order summary</span>
          <span className="flex items-center gap-2 font-semibold tabular-nums">
            {formatPrice(total)}
            <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden />
          </span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="mobile-summary"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="border-t border-line p-5">
                <SummaryBody />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </>
  );
}
