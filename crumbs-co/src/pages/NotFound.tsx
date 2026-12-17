import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CrumbledCookie } from '@/components/illustrations';
import { buttonClasses } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function NotFound() {
  const user = useAuthStore((s) => s.user);
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 py-16 text-center">
      <motion.div
        initial={{ rotate: -8, y: -20, opacity: 0 }}
        animate={{ rotate: 0, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 12 }}
        className="w-56"
      >
        <CrumbledCookie className="w-full" />
      </motion.div>
      <p className="mt-6 font-display text-5xl font-semibold">404</p>
      <h1 className="mt-2 text-2xl font-semibold">This page crumbled</h1>
      <p className="mt-2 text-muted">We couldn’t find what you were looking for. It may have been eaten.</p>
      <Link to={user ? '/' : '/login'} className={buttonClasses('primary', 'lg') + ' mt-8'}>
        {user ? 'Back to treats' : 'Go to login'}
      </Link>
    </div>
  );
}
