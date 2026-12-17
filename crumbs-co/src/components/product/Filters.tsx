import { useId } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { ProductTag } from '@/types';
import { cn, formatPrice } from '@/lib/utils';

export type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'rating';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'Most popular' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

const FILTER_TAGS: { value: ProductTag; label: string }[] = [
  { value: 'bestseller', label: 'Bestseller' },
  { value: 'eggless', label: 'Eggless' },
  { value: 'vegan', label: 'Vegan' },
];

interface Props {
  tags: ProductTag[];
  onToggleTag: (t: ProductTag) => void;
  maxPrice: number;
  priceCeiling: number;
  priceFloor: number;
  onMaxPrice: (v: number) => void;
  sort: SortKey;
  onSort: (v: SortKey) => void;
}

export function Filters({ tags, onToggleTag, maxPrice, priceCeiling, priceFloor, onMaxPrice, sort, onSort }: Props) {
  const priceId = useId();
  const sortId = useId();
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">Dietary and popularity filters</legend>
        {FILTER_TAGS.map((t) => {
          const active = tags.includes(t.value);
          return (
            <button
              key={t.value}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleTag(t.value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                active ? 'border-ink bg-ink text-page' : 'border-line bg-surface text-ink hover:border-caramel',
              )}
            >
              {active && <Check className="h-3.5 w-3.5" aria-hidden />}
              {t.label}
            </button>
          );
        })}
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <label htmlFor={priceId} className="whitespace-nowrap text-sm text-muted">
            Up to <span className="font-semibold text-ink tabular-nums">{formatPrice(maxPrice)}</span>
          </label>
          <input
            id={priceId}
            type="range"
            min={priceFloor}
            max={priceCeiling}
            step={10}
            value={maxPrice}
            onChange={(e) => onMaxPrice(Number(e.target.value))}
            className="w-36 cursor-pointer"
            aria-valuetext={formatPrice(maxPrice)}
          />
        </div>
        <div className="relative">
          <label htmlFor={sortId} className="sr-only">
            Sort by
          </label>
          <select
            id={sortId}
            value={sort}
            onChange={(e) => onSort(e.target.value as SortKey)}
            className="h-10 cursor-pointer appearance-none rounded-full border border-line bg-surface pl-4 pr-10 text-sm font-medium text-ink focus:border-caramel focus:outline-none focus:ring-2 focus:ring-caramel/40"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        </div>
      </div>
    </div>
  );
}
