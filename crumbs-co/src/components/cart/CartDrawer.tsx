import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { selectCartCount, useCartStore } from '@/store/cartStore';
import { backdropVariants, drawerVariants } from '@/lib/motion';
import { useFocusTrap } from '@/lib/hooks';
import { buttonClasses, Button } from '@/components/ui/Button';
import { CookieJar } from '@/components/illustrations';
import { CartItemRow } from './CartItem';
import { CartSummary } from './CartSummary';

export function CartDrawer() {
  const open = useCartStore((s) => s.drawerOpen);
  const auto = useCartStore((s) => s.drawerAuto);
  const openedByAdd = useCartStore((s) => s.drawerOpenedByAdd);
  const bump = useCartStore((s) => s.bump);
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const count = useCartStore(selectCartCount);
  const close = useCartStore((s) => s.closeDrawer);
  const cancelAutoClose = useCartStore((s) => s.cancelAutoClose);
  const ref = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Keyboard: Escape closes, Tab is trapped. An auto-opened drawer doesn't steal focus.
  useFocusTrap(ref, open, close, !openedByAdd);

  // Auto-close 2s after an add, unless the user starts interacting.
  useEffect(() => {
    if (!open || !auto) return;
    const t = setTimeout(close, 2000);
    return () => clearTimeout(t);
  }, [open, auto, bump, close]);

  // Close on navigation.
  useEffect(() => {
    close();
  }, [location.pathname, close]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-cocoa/30 backdrop-blur-[2px]"
            variants={backdropVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            onClick={close}
            aria-hidden
          />
          <motion.aside
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            variants={drawerVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            onPointerMove={auto ? cancelAutoClose : undefined}
            onFocusCapture={cancelAutoClose}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-line bg-page shadow-lg"
          >
            <header className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-2xl font-semibold">
                Your cart <span className="text-base font-normal text-muted">({count})</span>
              </h2>
              <button
                type="button"
                onClick={close}
                className="rounded-full p-2 text-muted transition-colors hover:bg-line/60 hover:text-ink"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <CookieJar className="mb-6 w-32" />
                <p className="text-2xl font-semibold">Your cart is empty</p>
                <p className="mt-2 text-muted">Fresh cookies and cakes are a click away.</p>
                <Button
                  className="mt-6"
                  onClick={() => {
                    close();
                    navigate('/');
                  }}
                >
                  Browse treats
                </Button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <CartItemRow key={item.id} item={item} compact onNavigate={close} />
                    ))}
                  </AnimatePresence>
                </ul>
                <footer className="space-y-4 border-t border-line bg-surface/60 px-5 py-5">
                  <CartSummary items={items} couponCode={couponCode} />
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/cart" className={buttonClasses('secondary', 'md', true)}>
                      View cart
                    </Link>
                    <Link to="/checkout" className={buttonClasses('primary', 'md', true)}>
                      Checkout
                    </Link>
                  </div>
                </footer>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
