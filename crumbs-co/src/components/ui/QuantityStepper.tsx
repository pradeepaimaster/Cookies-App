import { Minus, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { tap } from '@/lib/motion';
import { AnimatedNumber } from './AnimatedNumber';

interface Props {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}

export function QuantityStepper({ value, onChange, min = 1, max = 20, size = 'md', label = 'Quantity', className }: Props) {
  const btn = cn(
    'flex items-center justify-center rounded-full text-ink transition-colors hover:bg-line/60 disabled:opacity-40 disabled:hover:bg-transparent',
    size === 'sm' ? 'h-8 w-8' : 'h-10 w-10',
  );
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex items-center rounded-full border border-line bg-surface p-0.5', className)}
    >
      <motion.button
        type="button"
        whileTap={tap}
        className={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <Minus className="h-4 w-4" />
      </motion.button>
      <span className={cn('text-center font-medium', size === 'sm' ? 'w-7 text-sm' : 'w-9 text-base')} aria-live="polite">
        <AnimatedNumber value={value} />
      </span>
      <motion.button
        type="button"
        whileTap={tap}
        className={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <Plus className="h-4 w-4" />
      </motion.button>
    </div>
  );
}
