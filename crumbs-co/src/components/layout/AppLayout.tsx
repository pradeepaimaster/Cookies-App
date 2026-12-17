import { useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { PageTransition } from './PageTransition';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { FlyToCartLayer } from '@/components/cart/FlyToCartLayer';

/** Shell for every route: navbar (when signed in), animated page outlet, cart drawer, toasts. */
export function AppLayout() {
  const location = useLocation();
  const outlet = useOutlet();
  const user = useAuthStore((s) => s.user);
  const dark = useThemeStore((s) => s.dark);
  // The reset-password link signs the user in, but that page uses the full-screen auth layout.
  const chrome = Boolean(user) && location.pathname !== '/reset-password';

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-page focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      {chrome && <Navbar />}
      <main id="main" className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>{outlet}</PageTransition>
        </AnimatePresence>
      </main>
      {chrome && <Footer />}
      {chrome && <CartDrawer />}
      <FlyToCartLayer />
      <Toaster position="top-center" theme={dark ? 'dark' : 'light'} richColors closeButton />
    </div>
  );
}
