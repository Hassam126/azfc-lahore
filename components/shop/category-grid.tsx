'use client';

import Link from 'next/link';
import { useShopData } from '@/lib/data';
import { categoryEmoji } from '@/lib/format';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';

export function CategoryGrid() {
  const { categories, menu, loading } = useShopData();

  if (!loading && categories.length === 0) return null;

  return (
    <section className="py-14">
      <Container>
        <SectionHeading eyebrow="Explore" title="Food Categories" subtitle="Pick what you’re craving today." />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface-2" />
              ))
            : categories.map((cat) => {
                const count = menu.filter((m) => m.category === cat.name).length;
                return (
                  <Link
                    key={cat.id}
                    href={`/menu?category=${encodeURIComponent(cat.name)}`}
                    className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-5 text-center transition hover:-translate-y-1 hover:border-brand/60"
                  >
                    <span className="text-4xl transition group-hover:scale-110">{categoryEmoji(cat.name)}</span>
                    <span className="text-sm font-bold">{cat.name}</span>
                    <span className="text-xs text-muted">{count} items</span>
                  </Link>
                );
              })}
        </div>
      </Container>
    </section>
  );
}
