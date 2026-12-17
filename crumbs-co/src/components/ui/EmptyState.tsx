import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { fadeUp, staggerContainer } from '@/lib/motion';

interface Props {
  illustration: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ illustration, title, message, action }: Props) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center"
    >
      <motion.div variants={fadeUp} className="mb-6 w-40">
        {illustration}
      </motion.div>
      <motion.h2 variants={fadeUp} className="text-2xl font-semibold">
        {title}
      </motion.h2>
      <motion.p variants={fadeUp} className="mt-2 text-base text-muted">
        {message}
      </motion.p>
      {action && (
        <motion.div variants={fadeUp} className="mt-6">
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}
