'use client';

import Link from 'next/link';
import { useShopData } from '@/lib/data';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { FoodImage } from '@/components/shop/food-image';
import { getImageSrc } from '@/lib/format';

export function CategoryGrid() {
  const { categories, menu, loading } = useShopData();
  if (!loading && categories.length === 0) return null;

  return (
    <section className="py-12">
      <Container>
        <SectionHeading title="What are you craving?" />
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-32 w-28 animate-pulse rounded-3xl bg-surface-2" />)
            : categories.map((cat) => (
                <Link key={cat.id} href={`/menu?category=${encodeURIComponent(cat.name)}`} className="group w-28 shrink-0 text-center">
                  <span className="mx-auto block h-24 w-24 overflow-hidden rounded-full border-2 border-line bg-surface text-3xl transition group-hover:border-brand">
                    <FoodImage
                      item={
                        menu.find((m) => m.category === cat.name && getImageSrc(m)) ??
                        menu.find((m) => m.category === cat.name) ?? { name: cat.name, category: cat.name }
                      }
                      className="h-full w-full"
                    />
                  </span>
                  <span className="mt-2 block text-sm font-bold leading-tight">{cat.name}</span>
                  <span className="text-xs text-muted">{menu.filter((m) => m.category === cat.name).length} items</span>
                </Link>
              ))}
        </div>
      </Container>
    </section>
  );
}
