import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, Lock } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { CartItemRow } from '@/components/cart/CartItem';
import { CartSummary } from '@/components/cart/CartSummary';
import { EmptyState } from '@/components/ui/EmptyState';
import { CookieJar } from '@/components/illustrations';
import { Card } from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';

export default function Cart() {
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);

  if (items.length === 0) {
    return (
      <EmptyState
        illustration={<CookieJar className="w-full" />}
        title="Your cart is empty"
        message="Looks like you haven’t added anything yet. Fresh cookies and cakes are waiting."
        action={
          <Link to="/" className={buttonClasses('primary', 'lg')}>
            Browse treats
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-page px-4 pb-8 pt-4 sm:px-6">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Keep shopping
      </Link>
      <h1 className="mb-8 text-2xl font-semibold sm:text-5xl">Your cart</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <Card padded={false} className="px-5 sm:px-6">
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <CartItemRow key={item.id} item={item} />
              ))}
            </AnimatePresence>
          </ul>
        </Card>
        <Card className="h-fit space-y-5 lg:sticky lg:top-24">
          <h2 className="text-2xl font-semibold">Order summary</h2>
          <CartSummary items={items} couponCode={couponCode} showCoupon />
          <Link to="/checkout" className={buttonClasses('primary', 'lg', true)}>
            <Lock className="h-4 w-4" aria-hidden /> Proceed to checkout
          </Link>
          <p className="text-center text-sm text-muted">Coupons to try: SWEET10 · FREEDEL</p>
        </Card>
      </div>
    </div>
  );
}
