import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padded?: boolean;
}

export function Card({ className, interactive, padded = true, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-line bg-surface shadow-sm',
        interactive && 'transition-shadow hover:shadow-lg',
        padded && 'p-5 sm:p-6',
        className,
      )}
      {...rest}
    />
  );
}
