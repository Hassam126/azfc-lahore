'use client';

import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { MenuItem } from '@/lib/types';
import { defaultSize, formatPrice, getImageSrc } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { FoodImage } from '@/components/shop/food-image';
import { useCart } from '@/components/shop/cart-context';

type Props = { item: MenuItem; variant?: 'product' | 'deal' };

export function ProductCard({ item, variant = 'product' }: Props) {
  const { addToCart } = useCart();
  const sizes = Object.keys(item.prices);
  const [size, setSize] = useState<string | undefined>(() => defaultSize(item.prices));
  const [justAdded, setJustAdded] = useState(false);

  const currentSize = size && item.prices[size] !== undefined ? size : sizes[0];
  const price = currentSize ? item.prices[currentSize] : undefined;
  const isDeal = variant === 'deal';

  function handleAdd() {
    if (!currentSize) return;
    addToCart(item, currentSize);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-3xl border bg-surface transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10',
        'border-line',
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <FoodImage item={item} className="h-full w-full transition duration-300 group-hover:scale-105" />
        {isDeal && !getImageSrc(item)?.startsWith('/menu/') && (
          <span className="absolute left-3 top-3 rounded-lg bg-brand px-2.5 py-1 text-xs font-bold uppercase text-white">
            Deal
          </span>
        )}
        {item.is_popular && !isDeal && (
          <span className="absolute left-3 top-3 rounded-lg bg-accent px-2.5 py-1 text-xs font-bold uppercase text-ink">
            Popular
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-extrabold uppercase leading-none">{item.name}</h3>
          {price !== undefined && <span className="shrink-0 font-extrabold text-brand">{formatPrice(price)}</span>}
        </div>
        {item.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{item.description}</p>
        )}

        <div className="mt-auto pt-3">
          {sizes.length > 1 && (
            <div className="mb-3 grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Choose size">
              {sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={currentSize === s}
                  onClick={() => setSize(s)}
                  className={cn(
                    'rounded-lg border px-1 py-1 text-[11px] font-medium transition',
                    currentSize === s
                      ? 'border-brand bg-brand font-bold text-white'
                      : 'border-line bg-surface hover:border-brand',
                  )}
                >
                  {s} • {item.prices[s]}
                </button>
              ))}
            </div>
          )}

          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={handleAdd}
            disabled={!currentSize}
            aria-live="polite"
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" /> Added
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add to Order
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}

export function DealCard({ item }: { item: MenuItem }) {
  return <ProductCard item={item} variant="deal" />;
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="h-44 bg-surface-2 sm:h-48" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-2/3 rounded bg-surface-2" />
        <div className="h-3 w-full rounded bg-surface-2" />
        <div className="h-10 w-full rounded-xl bg-surface-2" />
      </div>
    </div>
  );
}
