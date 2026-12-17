import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = ['Address', 'Delivery', 'Payment'];

/** Address → Delivery → Payment with an animated progress line. */
export function Stepper({ current }: { current: number }) {
  return (
    <nav aria-label="Checkout progress" className="mb-10">
      <ol className="relative flex justify-between">
        <div className="absolute left-[16.667%] right-[16.667%] top-5 h-0.5 bg-line" aria-hidden>
          <motion.div
            className="h-full origin-left bg-caramel"
            initial={false}
            animate={{ scaleX: current / (STEPS.length - 1) }}
            transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          />
        </div>
        {STEPS.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={label} className="relative z-10 flex w-1/3 flex-col items-center gap-2" aria-current={active ? 'step' : undefined}>
              <motion.span
                initial={false}
                animate={{ scale: active ? 1.08 : 1 }}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
                  done && 'border-caramel bg-caramel text-cocoa',
                  active && 'border-ink bg-ink text-page',
                  !done && !active && 'border-line bg-page text-muted',
                )}
              >
                {done ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
              </motion.span>
              <span className={cn('text-sm', active ? 'font-semibold' : 'text-muted')}>
                {label}
                {done && <span className="sr-only"> (completed)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
