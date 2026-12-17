import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Product, ProductTag } from '@/types';
import { productService } from '@/services/productService';
import { useAuthStore } from '@/store/authStore';
import { fadeUp, staggerContainer } from '@/lib/motion';
import { formatPrice, greeting } from '@/lib/utils';
import { CategoryTabs, type CategoryFilter } from '@/components/product/CategoryTabs';
import { Filters, type SortKey } from '@/components/product/Filters';
import { ProductGrid } from '@/components/product/ProductGrid';
import { SearchBar } from '@/components/product/SearchBar';
import { Rating } from '@/components/product/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { CookieJar } from '@/components/illustrations';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

function Hero({ featured, onShopCakes }: { featured: Product | null; onShopCakes: () => void }) {
  const user = useAuthStore((s) => s.user);
  const first = user?.name.split(' ')[0] ?? 'friend';
  return (
    <section className="grain relative overflow-hidden rounded-[2rem] border border-line bg-sand/50 dark:bg-surface">
      <div className="grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[1.2fr_1fr] lg:p-14">
        <motion.div variants={staggerContainer} initial="hidden" animate="show">
          <motion.p variants={fadeUp} className="text-sm font-medium uppercase tracking-widest text-price">
            Fresh out of the oven
          </motion.p>
          <motion.h1 variants={fadeUp} className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {greeting()}, {first} <span aria-hidden>🍪</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-4 max-w-md text-base text-muted">
            Small-batch cookies and celebration cakes, baked every morning and delivered the same day.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={onShopCakes}>
              Shop cakes <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
            <a href="#treats" className={buttonClasses('secondary', 'lg')}>
              Browse all
            </a>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
          {featured ? (
            <Link
              to={`/product/${featured.id}`}
              className="group block overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={featured.image}
                  alt={featured.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm text-muted">Cake of the week</p>
                  <p className="font-display text-base font-semibold">{featured.name}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-price">{formatPrice(featured.price)}</p>
                  <Rating value={featured.rating} />
                </div>
              </div>
            </Link>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <Skeleton className="aspect-[4/3] rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-5 w-2/3" />
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [featured, setFeatured] = useState<Product | null>(null);
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') ?? '').trim().toLowerCase();

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [tags, setTags] = useState<ProductTag[]>([]);
  const [sort, setSort] = useState<SortKey>('popular');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const gridRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let alive = true;
    productService.list().then((p) => alive && setProducts(p));
    productService.featured().then((p) => alive && setFeatured(p));
    return () => {
      alive = false;
    };
  }, []);

  const { priceFloor, priceCeiling } = useMemo(() => {
    const prices = products?.map((p) => p.price) ?? [0, 1000];
    return { priceFloor: Math.floor(Math.min(...prices) / 10) * 10, priceCeiling: Math.ceil(Math.max(...prices) / 10) * 10 };
  }, [products]);
  const effectiveMax = maxPrice ?? priceCeiling;

  // Search + filters + sort all apply together.
  const { visible, counts } = useMemo(() => {
    if (!products) return { visible: null, counts: undefined };
    const matchesNonCategory = (p: Product) =>
      p.price <= effectiveMax &&
      tags.every((t) => p.tags.includes(t)) &&
      (!q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.includes(q) ||
        p.tags.some((t) => t.includes(q)) ||
        p.flavours?.some((f) => f.toLowerCase().includes(q)));
    const base = products.filter(matchesNonCategory);
    const list = base.filter((p) => category === 'all' || p.category === category);
    const sorted = [...list].sort((a, b) => {
      switch (sort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        default:
          return productService.popularity(b) - productService.popularity(a);
      }
    });
    return {
      visible: sorted,
      counts: {
        all: base.length,
        cookies: base.filter((p) => p.category === 'cookies').length,
        cakes: base.filter((p) => p.category === 'cakes').length,
      },
    };
  }, [products, category, tags, sort, effectiveMax, q]);

  const filtersActive = category !== 'all' || tags.length > 0 || maxPrice !== null || !!q || sort !== 'popular';

  const clearFilters = () => {
    setCategory('all');
    setTags([]);
    setSort('popular');
    setMaxPrice(null);
    const next = new URLSearchParams(params);
    next.delete('q');
    setParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-page space-y-12 px-4 pb-8 pt-4 sm:px-6">
      <Hero
        featured={featured}
        onShopCakes={() => {
          setCategory('cakes');
          gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      <section id="treats" ref={gridRef} className="scroll-mt-24 space-y-6" aria-labelledby="treats-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="treats-heading" className="text-2xl font-semibold sm:text-5xl">
              Our treats
            </h2>
            <p className="mt-1 text-muted" aria-live="polite">
              {visible ? `${visible.length} ${visible.length === 1 ? 'treat' : 'treats'}${q ? ` matching “${q}”` : ''}` : 'Loading…'}
            </p>
          </div>
          <CategoryTabs value={category} onChange={setCategory} counts={counts} />
        </div>

        <SearchBar className="md:hidden" id="search-mobile" />

        <div className="flex flex-col gap-3">
          <Filters
            tags={tags}
            onToggleTag={(t) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))}
            maxPrice={effectiveMax}
            priceFloor={priceFloor}
            priceCeiling={priceCeiling}
            onMaxPrice={setMaxPrice}
            sort={sort}
            onSort={setSort}
          />
          {filtersActive && (
            <button type="button" onClick={clearFilters} className="self-start text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
              Clear all filters
            </button>
          )}
        </div>

        {visible && visible.length === 0 ? (
          <EmptyState
            illustration={<CookieJar className="w-full" />}
            title="No treats found"
            message="Nothing matches those filters. Try a different search or clear the filters."
            action={<Button onClick={clearFilters}>Clear filters</Button>}
          />
        ) : (
          <ProductGrid products={visible} animationKey={category} />
        )}
      </section>
    </div>
  );
}
