'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { useShopData } from '@/lib/data';
import { cn } from '@/lib/cn';
import { Container } from '@/components/ui/container';
import { DealCard, ProductCard, ProductCardSkeleton } from '@/components/shop/product-card';
import { isDealCategory } from '@/lib/format';

export function MenuBrowser() {
  const router = useRouter();
  const params = useSearchParams();
  const { menu, categories, loading, error } = useShopData();

  const query = params.get('q') ?? '';
  const requested = params.get('category');
  // Original behaviour: pehli category (Deals) default, search ho to sab categories mein dhoondo.
  const activeCategory =
    categories.find((c) => c.name.toLowerCase() === requested?.toLowerCase())?.name ?? categories[0]?.name;

  const q = query.trim().toLowerCase();
  const items = menu.filter((item) => {
    const matchesCategory = q ? true : item.category === activeCategory;
    const matchesSearch =
      !q || item.name.toLowerCase().includes(q) || (item.description ?? '').toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  function setParams(next: { q?: string; category?: string }) {
    const sp = new URLSearchParams();
    if (next.q) sp.set('q', next.q);
    if (next.category) sp.set('category', next.category);
    const qs = sp.toString();
    router.replace(qs ? `/menu?${qs}` : '/menu', { scroll: false });
  }

  return (
    <Container className="py-8">
      <div className="mb-4 flex flex-col gap-4 border-y border-line py-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-1 text-sm font-bold text-brand">Our menu</p>
          <h1 className="border-l-4 border-brand pl-3 font-display text-3xl font-black uppercase leading-none">What are you craving?</h1>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setParams({ q: e.target.value, category: requested ?? undefined })}
            placeholder="Search Fajita, Deal 5, Zinger..."
            aria-label="Search menu"
            className="w-full rounded-full border border-line bg-surface py-2.5 pl-9 pr-4 text-sm focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      <div className="no-scrollbar sticky top-[68px] z-30 -mx-4 mb-3 flex gap-1.5 overflow-x-auto bg-background px-4 py-2 sm:mb-4 sm:gap-2 sm:py-3" role="tablist" aria-label="Categories">
        {categories.map((cat) => {
          const active = !q && activeCategory === cat.name;
          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={active}
              onClick={() => setParams({ category: cat.name })}
              className={cn(
                'whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:px-4 sm:py-2 sm:text-sm',
                active
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-surface hover:bg-surface-2',
              )}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Could not load the menu. Please refresh the page.
        </p>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="py-20 text-center text-muted">
          No items found{q ? ` for “${query}”` : ''}.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) =>
            isDealCategory(item.category) ? (
              <DealCard key={item.id} item={item} />
            ) : (
              <ProductCard key={item.id} item={item} />
            ),
          )}
        </div>
      )}
    </Container>
  );
}
