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
        'group flex overflow-hidden rounded-2xl border bg-surface transition sm:flex-col sm:rounded-3xl sm:hover:-translate-y-1 sm:hover:shadow-xl sm:hover:shadow-ink/10',
        'border-line',
      )}
    >
      <div className="relative aspect-square w-28 shrink-0 overflow-hidden sm:aspect-[4/3] sm:w-full">
        <FoodImage item={item} className="h-full w-full transition duration-300 group-hover:scale-105" />
        {isDeal && !getImageSrc(item)?.startsWith('/menu/') && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase text-white sm:left-3 sm:top-3 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs">
            Deal
          </span>
        )}
        {item.is_popular && !isDeal && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink sm:left-3 sm:top-3 sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs">
            Popular
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-3">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <h3 className="line-clamp-2 font-display text-base font-extrabold uppercase leading-none sm:line-clamp-none sm:text-lg">{item.name}</h3>
          {price !== undefined && <span className="shrink-0 font-extrabold text-brand">{formatPrice(price)}</span>}
        </div>
        {item.description && (
          <p className="mt-1 line-clamp-1 text-xs leading-relaxed text-muted sm:mt-1.5 sm:line-clamp-2">{item.description}</p>
        )}

        <div className="mt-auto pt-2 sm:pt-3">
          {sizes.length > 1 && (
            <div className="mb-2 flex flex-wrap gap-1 sm:mb-3 sm:grid sm:grid-cols-2 sm:gap-1.5" role="radiogroup" aria-label="Choose size">
              {sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={currentSize === s}
                  onClick={() => setSize(s)}
                  className={cn(
                    'rounded-lg border px-2 py-1 text-[11px] font-medium transition sm:px-1',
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
    <div className="flex animate-pulse overflow-hidden rounded-2xl border border-line bg-surface sm:block">
      <div className="aspect-square w-28 shrink-0 bg-surface-2 sm:aspect-auto sm:h-48 sm:w-full" />
      <div className="flex-1 space-y-3 p-3 sm:p-5">
        <div className="h-4 w-2/3 rounded bg-surface-2" />
        <div className="h-3 w-full rounded bg-surface-2" />
        <div className="h-10 w-full rounded-xl bg-surface-2" />
      </div>
    </div>
  );
}
