import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useDebounce } from '@/lib/hooks';
import { cn } from '@/lib/utils';

/**
 * Search box synced to the `?q=` URL param with a 300ms debounce.
 * Typing on another page takes you to the dashboard with the query.
 */
export function SearchBar({ className, id = 'search' }: { className?: string; id?: string }) {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const urlQ = params.get('q') ?? '';
  const [value, setValue] = useState(urlQ);
  const debounced = useDebounce(value, 300);
  const lastSynced = useRef(urlQ);

  // External URL changes (e.g. "Clear filters", navigating away) update the box.
  useEffect(() => {
    if (urlQ !== lastSynced.current) {
      lastSynced.current = urlQ;
      setValue(urlQ);
    }
  }, [urlQ]);

  // Debounced typing updates the URL.
  useEffect(() => {
    if (debounced === lastSynced.current) return;
    lastSynced.current = debounced;
    if (location.pathname !== '/') {
      if (debounced) navigate(`/?q=${encodeURIComponent(debounced)}`);
      return;
    }
    const next = new URLSearchParams(params);
    if (debounced) next.set('q', debounced);
    else next.delete('q');
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className={cn('relative', className)} role="search">
      <label htmlFor={id} className="sr-only">
        Search cookies and cakes
      </label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search cookies, cakes, flavours…"
        className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-muted/70 focus:border-caramel focus:outline-none focus:ring-2 focus:ring-caramel/40"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-line/60 hover:text-ink"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
