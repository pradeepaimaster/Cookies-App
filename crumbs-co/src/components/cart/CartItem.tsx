import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { CartItem as CartItemType } from '@/types';
import { useCartStore } from '@/store/cartStore';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { collapse, tap } from '@/lib/motion';
import { lineTotal } from '@/lib/pricing';
import { cn, formatPrice } from '@/lib/utils';

export function CartItemOptions({ item, className }: { item: Pick<CartItemType, 'size' | 'flavour' | 'message'>; className?: string }) {
  const parts = [item.size, item.flavour].filter(Boolean);
  if (!parts.length && !item.message) return null;
  return (
    <div className={cn('text-sm text-muted', className)}>
      {parts.length > 0 && <p>{parts.join(' · ')}</p>}
      {item.message && <p className="italic">“{item.message}”</p>}
    </div>
  );
}

export function CartItemRow({ item, compact = false, onNavigate }: { item: CartItemType; compact?: boolean; onNavigate?: () => void }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const addItem = useCartStore((s) => s.addItem);

  const onRemove = () => {
    removeItem(item.id);
    toast(`Removed ${item.product.name}`, {
      action: {
        label: 'Undo',
        onClick: () =>
          addItem({ product: item.product, quantity: item.quantity, size: item.size, flavour: item.flavour, message: item.message }),
      },
    });
  };

  return (
    <motion.li layout="position" variants={collapse} initial="initial" animate="animate" exit="exit" className="overflow-hidden">
      <div className={cn('flex gap-4', compact ? 'py-3' : 'py-5')}>
        <Link
          to={`/product/${item.product.id}`}
          onClick={onNavigate}
          className={cn('shrink-0 overflow-hidden rounded-xl border border-line bg-surface', compact ? 'h-16 w-16' : 'h-20 w-20 sm:h-24 sm:w-24')}
        >
          <img src={item.product.image} alt={item.product.name} className="h-full w-full object-cover" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                to={`/product/${item.product.id}`}
                onClick={onNavigate}
                className="block truncate font-medium hover:underline"
              >
                {item.product.name}
              </Link>
              <CartItemOptions item={item} />
            </div>
            <span className="shrink-0 font-medium text-price">
              <AnimatedNumber value={lineTotal(item)} format={formatPrice} />
            </span>
          </div>
          <div className="mt-auto flex items-center justify-between gap-2">
            <QuantityStepper
              size="sm"
              value={item.quantity}
              onChange={(q) => setQuantity(item.id, q)}
              label={`Quantity of ${item.product.name}`}
            />
            <motion.button
              type="button"
              whileTap={tap}
              onClick={onRemove}
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-muted transition-colors hover:bg-line/60 hover:text-danger"
              aria-label={`Remove ${item.product.name} from cart`}
            >
              <Trash2 className="h-4 w-4" />
              {!compact && <span>Remove</span>}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
