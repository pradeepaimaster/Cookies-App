import type { Category } from '@/types';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { layoutIds } from '@/lib/motion';

export type CategoryFilter = 'all' | Category;

interface Props {
  value: CategoryFilter;
  onChange: (v: CategoryFilter) => void;
  counts?: Partial<Record<CategoryFilter, number>>;
}

export function CategoryTabs({ value, onChange, counts }: Props) {
  return (
    <SegmentedTabs<CategoryFilter>
      ariaLabel="Category"
      layoutId={layoutIds.categoryPill}
      value={value}
      onChange={onChange}
      options={[
        { value: 'all', label: 'All', count: counts?.all },
        { value: 'cookies', label: '🍪 Cookies', count: counts?.cookies },
        { value: 'cakes', label: '🎂 Cakes', count: counts?.cakes },
      ]}
    />
  );
}
