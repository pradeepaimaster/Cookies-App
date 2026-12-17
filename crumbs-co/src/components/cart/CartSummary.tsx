import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Tag, X } from 'lucide-react';
import { toast } from 'sonner';
import type { CartItem } from '@/types';
import { useCartStore } from '@/store/cartStore';
import { orderService } from '@/services/orderService';
import { COUPONS, FREE_DELIVERY_ABOVE, computeTotals } from '@/lib/pricing';
import { cn, formatPrice } from '@/lib/utils';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';

export function CouponInput() {
  const couponCode = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    const coupon = await orderService.validateCoupon(code);
    setLoading(false);
    if (coupon) {
      applyCoupon(coupon.code);
      setCode('');
      toast.success(`${coupon.code} applied — ${coupon.label}`);
    } else {
      setError('That code isn’t valid. Try SWEET10 or FREEDEL.');
      toast.error('Invalid coupon code');
    }
  };

  if (couponCode) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-dashed border-mint bg-mint/10 px-3 py-2 text-sm">
        <span className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-success" aria-hidden />
          <span>
            <strong className="font-semibold">{couponCode}</strong> · {COUPONS[couponCode]?.label}
          </span>
        </span>
        <button
          type="button"
          onClick={() => {
            applyCoupon(null);
            toast('Coupon removed');
          }}
          className="rounded-full p-1 text-muted hover:bg-line/60 hover:text-ink"
          aria-label={`Remove coupon ${couponCode}`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="coupon" className="mb-1.5 block text-sm font-medium">
        Coupon code
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          placeholder="SWEET10"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'coupon-error' : undefined}
          className={cn(
            'h-10 min-w-0 flex-1 rounded-full border bg-surface px-4 text-sm uppercase tracking-wide text-ink placeholder:normal-case placeholder:text-muted/60 focus:border-caramel focus:outline-none focus:ring-2 focus:ring-caramel/40',
            error ? 'border-danger' : 'border-line',
          )}
        />
        <Button type="submit" variant="secondary" size="sm" className="h-10" loading={loading}>
          Apply
        </Button>
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            id="coupon-error"
            role="alert"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-1.5 text-sm text-danger"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}

interface SummaryProps {
  items: CartItem[];
  couponCode: string | null;
  showCoupon?: boolean;
  className?: string;
}

function Row({ label, children, strong, tone }: { label: string; children: React.ReactNode; strong?: boolean; tone?: 'success' }) {
  return (
    <div className={cn('flex items-center justify-between gap-4', strong ? 'text-base font-semibold' : 'text-sm', tone === 'success' && 'text-success')}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  );
}

export function CartSummary({ items, couponCode, showCoupon = false, className }: SummaryProps) {
  const t = computeTotals(items, couponCode);
  const toFree = FREE_DELIVERY_ABOVE + 1 - t.subtotal;

  return (
    <div className={cn('space-y-4', className)}>
      {showCoupon && <CouponInput />}
      <dl className="space-y-2.5">
        <Row label={`Subtotal (${t.itemCount} ${t.itemCount === 1 ? 'item' : 'items'})`}>
          <AnimatedNumber value={t.subtotal} format={formatPrice} />
        </Row>
        {t.discount > 0 && (
          <Row label={`Discount (${couponCode})`} tone="success">
            −<AnimatedNumber value={t.discount} format={formatPrice} />
          </Row>
        )}
        <Row label="Delivery">
          {t.deliveryFee === 0 ? <span className="font-medium text-success">Free</span> : formatPrice(t.deliveryFee)}
        </Row>
        {t.deliveryFee > 0 && toFree > 0 && couponCode !== 'FREEDEL' && (
          <p className="text-sm text-muted">Add {formatPrice(toFree)} more for free delivery.</p>
        )}
        <Row label="GST (5%)">
          <AnimatedNumber value={t.tax} format={formatPrice} />
        </Row>
        <div className="my-1 h-px bg-line" />
        <Row label="Total" strong>
          <AnimatedNumber value={t.total} format={formatPrice} />
        </Row>
      </dl>
    </div>
  );
}
