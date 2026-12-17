import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: ReactNode;
  /** Icon/button rendered inside the right edge of the field (e.g. show-password eye). */
  rightSlot?: ReactNode;
  /** Icon rendered inside the left edge. */
  leftIcon?: ReactNode;
  hideLabel?: boolean;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, rightSlot, leftIcon, hideLabel, id, className, containerClassName, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={containerClassName}>
      <label htmlFor={inputId} className={cn('mb-1.5 block text-sm font-medium', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted" aria-hidden>
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-11 w-full rounded-xl border bg-surface px-4 text-base text-ink transition-colors',
            'placeholder:text-muted/60 focus:border-caramel focus:outline-none focus:ring-2 focus:ring-caramel/40 focus:ring-offset-0',
            error ? 'border-danger' : 'border-line',
            rightSlot && 'pr-12',
            leftIcon && 'pl-10',
            className,
          )}
          {...rest}
        />
        {rightSlot && <div className="absolute inset-y-0 right-1 flex items-center">{rightSlot}</div>}
      </div>
      <AnimatePresence initial={false} mode="wait">
        {error ? (
          <motion.p
            key={error}
            id={`${inputId}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-1.5 text-sm text-danger"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <p id={`${inputId}-hint`} className="mt-1.5 text-sm text-muted">
            {hint}
          </p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
