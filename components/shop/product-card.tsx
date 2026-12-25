'use client';

import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { MenuItem } from '@/lib/types';
import { defaultSize, formatPrice } from '@/lib/format';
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
        'group flex flex-col overflow-hidden rounded-2xl border bg-surface transition',
        isDeal ? 'border-flame/40 hover:border-flame' : 'border-line hover:border-brand/50',
      )}
    >
      <div className="relative h-44 w-full overflow-hidden sm:h-48">
        <FoodImage item={item} className="h-full w-full transition duration-300 group-hover:scale-105" />
        {isDeal && (
          <span className="absolute left-3 top-3 rounded-lg bg-flame px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">
            Deal
          </span>
        )}
        {item.is_popular && !isDeal && (
          <span className="absolute left-3 top-3 rounded-lg bg-brand px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-black">
            Popular
          </span>
        )}
        {price !== undefined && (
          <span className="absolute right-3 top-3 rounded-lg border border-brand/30 bg-black/80 px-3 py-1 text-sm font-extrabold text-brand backdrop-blur">
            {formatPrice(price)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-lg font-bold leading-snug">{item.name}</h3>
        {item.description && (
          <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted">{item.description}</p>
        )}

        <div className="mt-auto pt-4">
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
                    'rounded-lg border px-2 py-1.5 text-xs font-medium transition',
                    currentSize === s
                      ? 'border-brand bg-brand font-bold text-black'
                      : 'border-line bg-background text-neutral-300 hover:border-neutral-500',
                  )}
                >
                  {s} • {item.prices[s]}
                </button>
              ))}
            </div>
          )}

          <Button
            variant="flame"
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
