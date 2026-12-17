import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { numberRoll } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface Props {
  value: number;
  format?: (n: number) => string;
  className?: string;
}

/** A number that rolls up when it grows and down when it shrinks. */
export function AnimatedNumber({ value, format = String, className }: Props) {
  const prev = useRef(value);
  const dir = value >= prev.current ? 1 : -1;
  useEffect(() => {
    prev.current = value;
  }, [value]);

  return (
    <span className={cn('relative inline-flex overflow-hidden align-bottom', className)}>
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.span
          key={value}
          custom={dir}
          variants={numberRoll}
          initial="initial"
          animate="animate"
          exit="exit"
          className="inline-block tabular-nums"
        >
          {format(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
