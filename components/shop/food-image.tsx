'use client';

import { useState } from 'react';
import { getImageSrc } from '@/lib/format';
import { stockPhoto } from '@/lib/photos';
import { cn } from '@/lib/cn';
import type { MenuItem } from '@/lib/types';

type Props = {
  item: Pick<MenuItem, 'name' | 'category' | 'image_url'> & { id?: number };
  className?: string;
  /** Flyer-style images (white background, price baked in) ko crop na karein. */
  contain?: boolean;
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Tarteeb: admin upload / deal flyer, phir public/food/<item-name>.jpg,
 * phir category ki photo (pizza.jpg, burger.jpg, ...), phir Unsplash, warna AZFC nishaan.
 */
function candidates(item: Props['item']): string[] {
  const kind = ['pizza', 'burger', 'sandwich', 'steak', 'fries', 'roll', 'drink', 'deal'].find((k) =>
    item.category.toLowerCase().includes(k),
  );
  return [getImageSrc(item), `/food/${slug(item.name)}.jpg`, `/food/${kind ?? slug(item.category)}-${((item.id ?? 0) % 3) + 1}.jpg`, `/food/${kind ?? slug(item.category)}.jpg`, stockPhoto(kind === 'steak' ? 'sandwich' : (kind ?? ''), item.id ?? item.name.length)].filter(
    (s): s is string => Boolean(s),
  );
}

export function FoodImage({ item, className, contain }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = candidates(item).find((s) => !failed.includes(s));
  const fail = (s: string) => setFailed((prev) => (prev.includes(s) ? prev : [...prev, s]));

  if (!src) {
    return (
      <div className={cn('flex items-center justify-center overflow-hidden bg-surface-2', className)} aria-label={item.name} role="img">
        <span className="font-display text-[0.6em] font-black italic text-brand/40">AZFC</span>
      </div>
    );
  }

  const isFlyer = contain ?? src.startsWith('/menu/');
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      src={src}
      alt={item.name}
      loading="lazy"
      onError={() => fail(src)}
      ref={(el) => {
        // React load hone se pehle wali error bhi pakre
        if (el?.complete && el.naturalWidth === 0) fail(src);
      }}
      className={cn(isFlyer ? 'bg-white object-contain' : 'object-cover', className)}
    />
  );
}
