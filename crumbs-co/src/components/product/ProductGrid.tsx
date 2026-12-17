import { AnimatePresence, motion } from 'framer-motion';
import type { Product } from '@/types';
import { STAGGER, easeOut } from '@/lib/motion';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { ProductCard } from './ProductCard';

const gridClasses = 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

interface Props {
  products: Product[] | null;
  /** Changing this replays the stagger-in (e.g. when switching category). */
  animationKey?: string;
  skeletonCount?: number;
}

export function ProductGrid({ products, animationKey = 'grid', skeletonCount = 8 }: Props) {
  if (!products) {
    return (
      <div className={gridClasses} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <ul key={animationKey} className={gridClasses}>
      <AnimatePresence mode="popLayout">
        {products.map((p, i) => (
          <motion.li
            key={p.id}
            layout
            // Stagger children 0.06s; each card fades up.
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: easeOut, delay: Math.min(i, 12) * STAGGER } }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
          >
            <ProductCard product={p} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
