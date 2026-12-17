import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Leaf, ShoppingBag, Truck, Zap } from 'lucide-react';
import type { Product } from '@/types';
import { productService } from '@/services/productService';
import { useCartStore } from '@/store/cartStore';
import { fadeUp, layoutIds, staggerContainer, tap } from '@/lib/motion';
import { unitPrice } from '@/lib/pricing';
import { cn, formatPrice } from '@/lib/utils';
import { Badge, tagTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Rating } from '@/components/product/ProductCard';
import { useAddToCart } from '@/components/cart/useAddToCart';
import NotFound from './NotFound';

const MESSAGE_MAX = 30;

function OptionChips({
  label,
  options,
  value,
  onChange,
  render,
}: {
  label: string;
  options: string[];
  value: string | undefined;
  onChange: (v: string) => void;
  render?: (o: string) => React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((o) => {
          const active = o === value;
          return (
            <motion.button
              key={o}
              type="button"
              role="radio"
              aria-checked={active}
              whileTap={tap}
              onClick={() => onChange(o)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                active ? 'border-ink bg-ink text-page' : 'border-line bg-surface hover:border-caramel',
              )}
            >
              {render ? render(o) : o}
            </motion.button>
          );
        })}
      </div>
    </fieldset>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <Skeleton className="aspect-[4/3] rounded-2xl" />
      <div className="space-y-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-6 w-1/4" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-12 w-1/2 rounded-full" />
      </div>
    </div>
  );
}

function ProductView({ product }: { product: Product }) {
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const addItem = useCartStore((s) => s.addItem);
  const imgRef = useRef<HTMLDivElement>(null);

  const [size, setSize] = useState(product.sizes?.[0]?.label);
  const [flavour, setFlavour] = useState(product.flavours?.[0]);
  const [message, setMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [related, setRelated] = useState<Product[] | null>(null);

  useEffect(() => {
    let alive = true;
    productService.related(product.id).then((r) => alive && setRelated(r));
    return () => {
      alive = false;
    };
  }, [product.id]);

  const price = unitPrice({ product, size });
  const isCake = product.category === 'cakes';
  const item = { product, quantity, size, flavour, message: isCake && message.trim() ? message.trim() : undefined };

  const onAdd = () => addToCart(item, { sourceEl: imgRef.current });
  const onBuyNow = () => {
    if (!product.inStock) return;
    addItem(item);
    navigate('/checkout');
  };

  return (
    <>
      <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
        <motion.div
          ref={imgRef}
          layoutId={layoutIds.productImage(product.id)}
          className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface shadow-sm md:sticky md:top-24 md:self-start"
        >
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          <div className="absolute left-4 top-4 flex gap-2">
            {product.tags.map((t) => (
              <Badge key={t} tone={tagTone[t]}>
                {t}
              </Badge>
            ))}
          </div>
        </motion.div>

        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6">
          <motion.div variants={fadeUp}>
            <p className="text-sm font-medium uppercase tracking-widest text-price">{isCake ? 'Celebration cake' : 'Cookies'}</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-5xl">{product.name}</h1>
            <div className="mt-3 flex items-center gap-3">
              <Rating value={product.rating} />
              <span className="text-sm text-muted">· Baked to order</span>
            </div>
          </motion.div>

          <motion.p variants={fadeUp} className="text-2xl font-semibold text-price">
            <AnimatedNumber value={price} format={formatPrice} />
            {size && <span className="ml-2 text-sm font-normal text-muted">for {size}</span>}
          </motion.p>

          <motion.p variants={fadeUp} className="leading-relaxed text-muted">
            {product.description}
          </motion.p>

          {product.sizes && (
            <motion.div variants={fadeUp}>
              <OptionChips
                label="Size"
                options={product.sizes.map((s) => s.label)}
                value={size}
                onChange={setSize}
                render={(o) => {
                  const delta = product.sizes!.find((s) => s.label === o)!.priceDelta;
                  return (
                    <span>
                      {o}
                      {delta > 0 && <span className="ml-1 opacity-70">+{formatPrice(delta)}</span>}
                    </span>
                  );
                }}
              />
            </motion.div>
          )}

          {product.flavours && (
            <motion.div variants={fadeUp}>
              <OptionChips label="Flavour" options={product.flavours} value={flavour} onChange={setFlavour} />
            </motion.div>
          )}

          {isCake && (
            <motion.div variants={fadeUp}>
              <label htmlFor="cake-message" className="mb-1.5 flex justify-between text-sm font-medium">
                <span>Message on cake <span className="font-normal text-muted">(optional)</span></span>
                <span className={cn('tabular-nums', message.length >= MESSAGE_MAX ? 'text-danger' : 'text-muted')} aria-live="polite">
                  {message.length}/{MESSAGE_MAX}
                </span>
              </label>
              <input
                id="cake-message"
                value={message}
                maxLength={MESSAGE_MAX}
                onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX))}
                placeholder="Happy Birthday Riya"
                className="h-11 w-full rounded-xl border border-line bg-surface px-4 text-base text-ink placeholder:text-muted/60 focus:border-caramel focus:outline-none focus:ring-2 focus:ring-caramel/40"
              />
            </motion.div>
          )}

          <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <QuantityStepper value={quantity} onChange={setQuantity} />
            <Button size="lg" onClick={onAdd} disabled={!product.inStock} className="flex-1 sm:flex-none">
              <ShoppingBag className="h-4 w-4" aria-hidden /> {product.inStock ? 'Add to cart' : 'Sold out'}
            </Button>
            <Button size="lg" variant="accent" onClick={onBuyNow} disabled={!product.inStock} className="flex-1 sm:flex-none">
              <Zap className="h-4 w-4" aria-hidden /> Buy now
            </Button>
          </motion.div>
          {product.inStock && (
            <motion.p variants={fadeUp} className="text-sm text-muted">
              Total for {quantity}: <strong className="text-ink">{formatPrice(price * quantity)}</strong>
            </motion.p>
          )}

          <motion.ul variants={fadeUp} className="grid gap-3 rounded-2xl border border-line bg-surface p-4 text-sm sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-price" aria-hidden /> Same-day delivery in 2-hour slots
            </li>
            <li className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-success" aria-hidden />
              {product.tags.includes('vegan') ? 'Plant-based' : product.tags.includes('eggless') ? '100% eggless' : 'Real butter, no preservatives'}
            </li>
          </motion.ul>
        </motion.div>
      </div>

      <section className="mt-20 space-y-6" aria-labelledby="related-heading">
        <h2 id="related-heading" className="text-2xl font-semibold">
          You may also like
        </h2>
        <ProductGrid products={related} skeletonCount={4} animationKey={product.id} />
      </section>
    </>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  // Known products render immediately so the image can morph from the card (shared layoutId).
  const [product, setProduct] = useState<Product | null | undefined>(() => productService.peek(id) ?? undefined);

  useEffect(() => {
    let alive = true;
    if (!id) return;
    productService.get(id).then((p) => alive && setProduct(p));
    return () => {
      alive = false;
    };
  }, [id]);

  if (product === null) return <NotFound />;

  return (
    <div className="mx-auto max-w-page px-4 pb-8 pt-4 sm:px-6">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 rounded-full px-1 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to treats
      </Link>
      {product ? <ProductView key={product.id} product={product} /> : <DetailSkeleton />}
    </div>
  );
}
