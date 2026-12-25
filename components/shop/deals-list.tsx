'use client';

import { useShopData } from '@/lib/data';
import { isDealCategory } from '@/lib/format';
import { Container } from '@/components/ui/container';
import { DealCard, ProductCardSkeleton } from '@/components/shop/product-card';

export function DealsList() {
  const { menu, loading, error } = useShopData();
  const deals = menu.filter((m) => isDealCategory(m.category));

  return (
    <Container className="py-10">
      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Deals load nahi ho sakeen. Page refresh karein.</p>
      ) : !loading && deals.length === 0 ? (
        <p className="py-16 text-center text-muted">No deals right now.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : deals.map((item) => (
                <div key={item.id} className="reveal grid">
                  <DealCard item={item} />
                </div>
              ))}
        </div>
      )}
    </Container>
  );
}
