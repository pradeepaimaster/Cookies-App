import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import type { OrderStatus, ProductTag } from '@/types';

export type BadgeTone = 'strawberry' | 'caramel' | 'mint' | 'sand' | 'cocoa';

const tones: Record<BadgeTone, string> = {
  strawberry: 'bg-strawberry text-cocoa',
  caramel: 'bg-caramel text-cocoa',
  mint: 'bg-mint text-cocoa',
  sand: 'bg-sand text-cocoa',
  cocoa: 'bg-cocoa text-cream',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = 'sand', className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-medium capitalize', tones[tone], className)}
      {...rest}
    />
  );
}

export const tagTone: Record<ProductTag, BadgeTone> = {
  bestseller: 'caramel',
  new: 'strawberry',
  eggless: 'sand',
  vegan: 'mint',
};

export const statusMeta: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  placed: { label: 'Placed', tone: 'sand' },
  baking: { label: 'Baking', tone: 'caramel' },
  out_for_delivery: { label: 'Out for delivery', tone: 'strawberry' },
  delivered: { label: 'Delivered', tone: 'mint' },
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const meta = statusMeta[status];
  return (
    <Badge tone={meta.tone} className={cn('normal-case', className)}>
      {meta.label}
    </Badge>
  );
}
