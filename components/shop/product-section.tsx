'use client';

import { useShopData } from '@/lib/data';
import { isDealCategory } from '@/lib/format';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { DealCard, ProductCard, ProductCardSkeleton } from '@/components/shop/product-card';

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

export function PopularProducts() {
  const { menu, loading, error } = useShopData();
  const regular = menu.filter((m) => !isDealCategory(m.category));
  const flagged = regular.filter((m) => m.is_popular);
  const items = (flagged.length > 0 ? flagged : regular).slice(0, 6);

  if (!loading && !error && items.length === 0) return null;

  return (
    <section className="py-14">
      <Container>
        <SectionHeading
          eyebrow="Customer favourites"
          title="Popular Products"
          subtitle="The dishes Lahore keeps coming back for."
          href="/menu"
          linkLabel="Full menu"
        />
        {error ? (
          <p className="rounded-xl border border-red-900 bg-red-950/40 p-4 text-sm text-red-300">
            Menu load nahi ho saka. Page refresh karein, ya `.env.local` keys check karein.
          </p>
        ) : (
          <Grid>
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : items.map((item) => <ProductCard key={item.id} item={item} />)}
          </Grid>
        )}
      </Container>
    </section>
  );
}

export function SpecialDeals() {
  const { menu, loading, error } = useShopData();
  const deals = menu.filter((m) => isDealCategory(m.category)).slice(0, 6);

  if (!loading && !error && deals.length === 0) return null;

  return (
    <section className="border-y border-line bg-surface/60 py-14">
      <Container>
        <SectionHeading
          eyebrow="Save more"
          title="Special Deals"
          subtitle="Combo deals made for sharing."
          href="/menu?category=Deals"
          linkLabel="All deals"
        />
        {!error && (
          <Grid>
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : deals.map((item) => <DealCard key={item.id} item={item} />)}
          </Grid>
        )}
      </Container>
    </section>
  );
}
