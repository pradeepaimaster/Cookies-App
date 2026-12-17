import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Redirect } from '@/components/layout/Redirect';
import { AnimatePresence, motion } from 'framer-motion';
import { Banknote, CalendarDays, CreditCard, Info, MapPin, Smartphone } from 'lucide-react';
import type { PaymentMethod } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { selectSelectedAddress, useOrderStore } from '@/store/orderStore';
import { paymentService } from '@/services/paymentService';
import { orderService } from '@/services/orderService';
import { computeTotals, formatDate } from '@/lib/pricing';
import { formatPrice } from '@/lib/utils';
import { layoutIds } from '@/lib/motion';
import { Stepper } from '@/components/checkout/Stepper';
import { OrderSummaryPanel } from '@/components/checkout/OrderSummaryPanel';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CardForm } from '@/components/payment/CardForm';
import { UpiPanel } from '@/components/payment/UpiPanel';
import { PaymentStatusOverlay } from '@/components/payment/PaymentStatusOverlay';

export default function Payment() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user)!;
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clear);
  const address = useOrderStore(selectSelectedAddress);
  const deliveryDate = useOrderStore((s) => s.deliveryDate);
  const deliverySlot = useOrderStore((s) => s.deliverySlot);
  const resetDraft = useOrderStore((s) => s.resetDraft);

  const [method, setMethod] = useState<PaymentMethod>('card');
  const [phase, setPhase] = useState<'idle' | 'processing' | 'failed'>('idle');
  const [failMessage, setFailMessage] = useState<string>();
  // Only the last 4 digits are kept, and only in memory, so "Try again" can resubmit.
  const lastAttempt = useRef<string | undefined>(undefined);
  // Once an order is being placed, the cart empties — skip the guards so we don't bounce away.
  const placing = useRef(false);

  if (!placing.current) {
    if (items.length === 0) return <Redirect to="/cart" replace />;
    if (!address || !deliveryDate || !deliverySlot) return <Redirect to="/checkout" replace state={{ step: address ? 1 : 0 }} />;
  }

  const totals = computeTotals(items, couponCode);

  const pay = async (cardLast4?: string) => {
    if (!address || !deliveryDate || !deliverySlot) return;
    lastAttempt.current = cardLast4;
    setPhase('processing');
    try {
      await paymentService.pay({ method, amount: totals.total, cardLast4 });
      placing.current = true;
      const { id: _addrId, ...addr } = address;
      const order = await orderService.create(user.id, {
        items,
        address: addr,
        deliveryDate,
        deliverySlot,
        paymentMethod: method,
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        tax: totals.tax,
        discount: totals.discount,
        total: totals.total,
        couponCode,
      });
      clearCart();
      resetDraft();
      navigate(`/order/success/${order.id}`, { replace: true });
    } catch (err) {
      placing.current = false;
      setFailMessage((err as Error).message);
      setPhase('failed');
    }
  };

  return (
    <div className="mx-auto max-w-page px-4 pb-8 pt-4 sm:px-6">
      <h1 className="mb-8 text-2xl font-semibold sm:text-5xl">Payment</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Stepper current={2} />

          {address && deliveryDate && deliverySlot && (
            <Card className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-price" aria-hidden />
                <div>
                  <p className="font-semibold">{address.fullName}</p>
                  <p className="text-muted">
                    {address.line1}, {address.city} {address.pincode}
                  </p>
                </div>
              </div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-price" aria-hidden />
                  <div>
                    <p className="font-semibold">{formatDate(deliveryDate, { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                    <p className="text-muted">{deliverySlot}</p>
                  </div>
                </div>
                <Link to="/checkout" state={{ step: 0 }} className="font-medium underline-offset-4 hover:underline">
                  Change
                </Link>
              </div>
            </Card>
          )}

          <Card className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-2xl font-semibold">How would you like to pay?</h2>
              <SegmentedTabs<PaymentMethod>
                ariaLabel="Payment method"
                layoutId={layoutIds.paymentTab}
                value={method}
                onChange={setMethod}
                size="sm"
                options={[
                  { value: 'card', label: 'Card', icon: <CreditCard className="h-4 w-4" aria-hidden /> },
                  { value: 'upi', label: 'UPI', icon: <Smartphone className="h-4 w-4" aria-hidden /> },
                  { value: 'cod', label: 'Cash', icon: <Banknote className="h-4 w-4" aria-hidden /> },
                ]}
              />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={method}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
              >
                {method === 'card' && <CardForm amount={totals.total} onPay={(last4) => pay(last4)} />}
                {method === 'upi' && <UpiPanel amount={totals.total} onPay={() => pay()} />}
                {method === 'cod' && (
                  <div className="space-y-5">
                    <div className="flex gap-3 rounded-2xl bg-sand/50 p-4 dark:bg-line/40">
                      <Banknote className="h-5 w-5 shrink-0 text-price" aria-hidden />
                      <p>
                        Pay <strong>{formatPrice(totals.total)}</strong> in cash (or UPI) when your order arrives. Please keep exact change
                        ready — our riders carry limited change.
                      </p>
                    </div>
                    <Button size="lg" fullWidth onClick={() => pay()}>
                      Place order · {formatPrice(totals.total)}
                    </Button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <p className="flex items-start gap-2 border-t border-line pt-4 text-sm text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              Demo checkout — no real payment is taken and card details are never stored. Any valid-looking card works; cards ending
              in 0000 are declined.
            </p>
          </Card>
        </div>
        <OrderSummaryPanel />
      </div>

      <PaymentStatusOverlay
        phase={phase}
        message={failMessage}
        onRetry={() => pay(lastAttempt.current)}
        onChangeMethod={() => setPhase('idle')}
      />
    </div>
  );
}
