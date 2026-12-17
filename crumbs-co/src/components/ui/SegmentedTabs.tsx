import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface Props<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Unique per instance so the sliding pill only animates within its own group. */
  layoutId: string;
  ariaLabel: string;
  className?: string;
  size?: 'sm' | 'md';
}

/** Pill tabs with a sliding indicator (shared `layoutId`). */
export function SegmentedTabs<T extends string>({ options, value, onChange, layoutId, ariaLabel, className, size = 'md' }: Props<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn('scrollbar-none inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1', className)}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative flex shrink-0 items-center gap-1.5 rounded-full font-medium transition-colors',
              size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2 text-sm',
              active ? 'text-page' : 'text-muted hover:text-ink',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {o.icon}
              {o.label}
              {o.count !== undefined && <span className={cn('tabular-nums', active ? 'opacity-80' : 'opacity-60')}>{o.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
