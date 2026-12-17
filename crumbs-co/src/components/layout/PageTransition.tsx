import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { pageVariants, pageVariantsReduced } from '@/lib/motion';

/** Fade + slide up 16px. Used inside <AnimatePresence mode="wait"> keyed by route. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div variants={reduce ? pageVariantsReduced : pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  );
}
