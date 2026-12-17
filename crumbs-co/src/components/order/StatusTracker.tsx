import { motion, useReducedMotion } from 'framer-motion';
import { Bike, Check, ChefHat, ClipboardCheck, Home } from 'lucide-react';
import type { OrderStatus } from '@/types';
import { cn } from '@/lib/utils';

const STEPS: { status: OrderStatus; label: string; icon: typeof Check }[] = [
  { status: 'placed', label: 'Placed', icon: ClipboardCheck },
  { status: 'baking', label: 'Baking', icon: ChefHat },
  { status: 'out_for_delivery', label: 'Out for delivery', icon: Bike },
  { status: 'delivered', label: 'Delivered', icon: Home },
];

/** Placed → Baking → Out for delivery → Delivered; the current step pulses. */
export function StatusTracker({ status }: { status: OrderStatus }) {
  const reduce = useReducedMotion();
  const current = STEPS.findIndex((s) => s.status === status);

  return (
    <ol className="relative grid grid-cols-4" aria-label="Order status">
      <div className="absolute left-[12.5%] right-[12.5%] top-6 h-1 rounded-full bg-line" aria-hidden>
        <motion.div
          className="h-full origin-left rounded-full bg-mint"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: current / (STEPS.length - 1) }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
        />
      </div>
      {STEPS.map((s, i) => {
        const Icon = s.icon;
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.status} className="relative z-10 flex flex-col items-center gap-2 text-center" aria-current={active ? 'step' : undefined}>
            <span className="relative flex h-12 w-12 items-center justify-center">
              {active && status !== 'delivered' && !reduce && (
                <motion.span
                  className="absolute inset-0 rounded-full bg-mint"
                  animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                />
              )}
              <span
                className={cn(
                  'relative flex h-12 w-12 items-center justify-center rounded-full border-2 transition-colors',
                  done || active ? 'border-mint bg-mint text-cocoa' : 'border-line bg-surface text-muted',
                )}
              >
                {done ? <Check className="h-5 w-5" aria-hidden /> : <Icon className="h-5 w-5" aria-hidden />}
              </span>
            </span>
            <span className={cn('text-sm', active ? 'font-semibold' : 'text-muted')}>
              {s.label}
              <span className="sr-only">{done ? ' (done)' : active ? ' (current)' : ''}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
