import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function cardBrand(number: string): string {
  const d = number.replace(/\D/g, '');
  if (/^4/.test(d)) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(d)) return 'RuPay';
  if (/^3[47]/.test(d)) return 'AMEX';
  return 'CARD';
}

interface Props {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
  flipped: boolean;
}

/** Live card preview — flips to show the back while the CVV field is focused. */
export function CardPreview({ number, name, expiry, cvv, flipped }: Props) {
  const digits = number.replace(/\D/g, '');
  const shown = (digits + '•'.repeat(16 - digits.length)).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const face = 'absolute inset-0 overflow-hidden rounded-2xl p-5 text-cream shadow-lg backface-hidden sm:p-6';

  return (
    <div className="mx-auto w-full max-w-sm [perspective:1200px]" aria-hidden>
      <motion.div
        className="preserve-3d relative aspect-[1.586] w-full"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 20 }}
      >
        {/* Front */}
        <div className={cn(face, 'bg-cocoa')}>
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-caramel/25" />
          <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-strawberry/15" />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between">
              <div className="h-8 w-11 rounded-md bg-gradient-to-br from-caramel to-sand" />
              <span className="font-display text-base font-semibold italic tracking-wide">{cardBrand(number)}</span>
            </div>
            <p className="font-mono text-base tracking-[0.12em] sm:text-2xl">{shown}</p>
            <div className="flex items-end justify-between gap-4 text-sm">
              <div className="min-w-0">
                <p className="text-cream/60">Card holder</p>
                <p className="truncate font-medium uppercase tracking-wide">{name || 'Your name'}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-cream/60">Expires</p>
                <p className="font-medium tabular-nums">{expiry || 'MM/YY'}</p>
              </div>
            </div>
          </div>
        </div>
        {/* Back */}
        <div className={cn(face, 'bg-cocoa px-0 sm:px-0')} style={{ transform: 'rotateY(180deg)' }}>
          <div className="mt-4 h-11 bg-black/70" />
          <div className="mx-5 mt-5 flex items-center gap-3">
            <div className="h-9 flex-1 rounded bg-cream/90" />
            <div className="flex h-9 w-16 items-center justify-center rounded bg-cream font-mono text-base text-cocoa">
              {cvv ? cvv.replace(/./g, '•') : 'CVV'}
            </div>
          </div>
          <p className="mx-5 mt-4 text-sm text-cream/60">Demo card · nothing is charged or stored</p>
        </div>
      </motion.div>
    </div>
  );
}
