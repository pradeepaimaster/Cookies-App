import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { LogOut, Moon, Package, ShoppingBag, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { selectCartCount, useCartStore } from '@/store/cartStore';
import { useThemeStore } from '@/store/themeStore';
import { useClickOutside, useScrolled } from '@/lib/hooks';
import { badgePop, cartBounce, tap } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { SearchBar } from '@/components/product/SearchBar';

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 rounded-full" aria-label="Crumbs & Co. home">
      <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden>
        <circle cx="32" cy="32" r="28" fill="#D4A373" />
        <g fill="#3E2723">
          <circle cx="22" cy="22" r="4" />
          <circle cx="40" cy="20" r="3" />
          <circle cx="44" cy="38" r="4" />
          <circle cx="26" cy="42" r="3.5" />
          <circle cx="33" cy="31" r="2.5" />
        </g>
      </svg>
      <span className="font-display text-2xl font-semibold tracking-tight">
        Crumbs<span className="text-caramel">&amp;</span>Co.
      </span>
    </Link>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { dark, toggle } = useThemeStore();
  return (
    <motion.button
      type="button"
      whileTap={tap}
      onClick={toggle}
      className={cn('flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-line/60', className)}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? 'moon' : 'sun'}
          initial={{ rotate: -90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 90, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {dark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

function CartButton() {
  const count = useCartStore(selectCartCount);
  const bump = useCartStore((s) => s.bump);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const controls = useAnimationControls();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (bump > 0 && !reduce) controls.start(cartBounce);
  }, [bump, controls, reduce]);

  return (
    <motion.button
      id="cart-icon"
      type="button"
      onClick={() => openDrawer(false)}
      whileTap={tap}
      animate={controls}
      className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-line/60"
      aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}
    >
      <ShoppingBag className="h-5 w-5" />
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            variants={badgePop}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-strawberry px-1 text-sm font-semibold leading-none text-cocoa"
            aria-hidden
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function ProfileMenu() {
  const user = useAuthStore((s) => s.user)!;
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, open, () => setOpen(false));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const onLogout = async () => {
    setOpen(false);
    await authService.logout().catch(() => {});
    logout();
    toast.success('Logged out. See you soon!');
    navigate('/login');
  };

  return (
    <div ref={ref} className="relative">
      <motion.button
        type="button"
        whileTap={tap}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-caramel text-sm font-semibold text-cocoa"
      >
        {initials}
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 w-56 origin-top-right overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-lg"
          >
            <div className="px-3 py-2">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-sm text-muted">{user.email}</p>
            </div>
            <div className="my-1 h-px bg-line" />
            <Link
              to="/orders"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-line/50"
            >
              <Package className="h-4 w-4" /> My Orders
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={onLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-line/50"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Navbar() {
  const scrolled = useScrolled(8);
  return (
    <header
      className={cn(
        'no-print sticky top-0 z-40 transition-all duration-300 print:hidden',
        scrolled ? 'border-b border-line/70 bg-page/75 py-2 shadow-sm backdrop-blur-md' : 'border-b border-transparent bg-page py-4',
      )}
    >
      <nav className="mx-auto flex max-w-page items-center gap-3 px-4 sm:px-6" aria-label="Main">
        <Logo />
        <div className="ml-4 hidden flex-1 md:block">
          <SearchBar className="max-w-sm" />
        </div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <NavLink
            to="/orders"
            className={({ isActive }) =>
              cn('hidden rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-line/60 sm:block', isActive && 'bg-line/60')
            }
          >
            My Orders
          </NavLink>
          <ThemeToggle />
          <CartButton />
          <ProfileMenu />
        </div>
      </nav>
    </header>
  );
}
