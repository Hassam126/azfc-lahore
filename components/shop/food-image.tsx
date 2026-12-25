'use client';

import { useState } from 'react';
import { categoryEmoji, getImageSrc } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { MenuItem } from '@/lib/types';

type Props = {
  item: Pick<MenuItem, 'name' | 'category' | 'image_url'>;
  className?: string;
  /** Flyer-style images (white background, price baked in) ko crop na karein. */
  contain?: boolean;
};

export function FoodImage({ item, className, contain }: Props) {
  const src = getImageSrc(item);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-linear-to-br from-surface-2 to-neutral-900 text-5xl',
          className,
        )}
        aria-label={item.name}
        role="img"
      >
        {categoryEmoji(item.category)}
      </div>
    );
  }

  const isFlyer = contain ?? src.startsWith('/menu/');
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={item.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn(isFlyer ? 'bg-white object-contain' : 'object-cover', className)}
    />
  );
}
