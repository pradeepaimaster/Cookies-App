import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Star } from 'lucide-react';
import type { Product } from '@/types';
import { cardHover, cardImageHover, layoutIds, tap } from '@/lib/motion';
import { cn, formatPrice } from '@/lib/utils';
import { Badge, tagTone } from '@/components/ui/Badge';
import { useAddToCart } from '@/components/cart/useAddToCart';

export function Rating({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-sm', className)} aria-label={`Rated ${value} out of 5`}>
      <Star className="h-4 w-4 fill-caramel text-caramel" aria-hidden />
      <span className="font-medium">{value.toFixed(1)}</span>
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const addToCart = useAddToCart();
  const tag = product.tags.find((t) => t === 'bestseller' || t === 'new') ?? product.tags[0];

  const onQuickAdd = () =>
    addToCart(
      { product, quantity: 1, size: product.sizes?.[0]?.label, flavour: product.flavours?.[0] },
      { sourceEl: imgRef.current },
    );

  return (
    <motion.article className="h-full">
      <motion.div
        initial="rest"
        animate="rest"
        whileHover="hover"
        variants={cardHover}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface"
      >
        <Link to={`/product/${product.id}`} className="relative block overflow-hidden rounded-t-2xl" tabIndex={-1} aria-hidden>
          <motion.div layoutId={layoutIds.productImage(product.id)} className="aspect-[4/3] overflow-hidden">
            <motion.img
              ref={imgRef}
              src={product.image}
              alt=""
              loading="lazy"
              variants={cardImageHover}
              transition={{ duration: 0.4 }}
              className={cn('h-full w-full object-cover', !product.inStock && 'opacity-60 grayscale-[40%]')}
            />
          </motion.div>
          {tag && (
            <Badge tone={tagTone[tag]} className="absolute left-3 top-3 shadow-sm">
              {tag}
            </Badge>
          )}
          {!product.inStock && (
            <Badge tone="cocoa" className="absolute right-3 top-3">
              Sold out
            </Badge>
          )}
        </Link>
        <div className="flex flex-1 flex-col gap-1 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-semibold leading-snug">
              <Link to={`/product/${product.id}`} className="after:absolute after:inset-0 focus:outline-none">
                <span className="hover:underline">{product.name}</span>
              </Link>
            </h3>
            <Rating value={product.rating} className="shrink-0" />
          </div>
          <p className="text-sm text-muted">
            {product.category === 'cakes' ? 'Cake · from 0.5 kg' : 'Cookies'}
          </p>
          <div className="mt-auto flex items-center justify-between pt-3">
            <span className="text-base font-semibold text-price">
              {product.sizes ? <span className="mr-1 text-sm font-normal text-muted">from</span> : null}
              {formatPrice(product.price)}
            </span>
            <motion.button
              type="button"
              whileTap={tap}
              onClick={onQuickAdd}
              disabled={!product.inStock}
              className="relative z-10 inline-flex h-9 items-center gap-1 rounded-full bg-ink px-4 text-sm font-medium text-page transition-colors hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={product.inStock ? `Add ${product.name} to cart` : `${product.name} is sold out`}
            >
              <Plus className="h-4 w-4" aria-hidden /> Add
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}
