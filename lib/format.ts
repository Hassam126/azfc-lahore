import type { MenuItem } from '@/lib/types';

export const formatPrice = (amount: number) => `Rs. ${amount.toLocaleString('en-US')}`;

export const isDealCategory = (name: string) => /deal/i.test(name);

/** Size jo pehle se select hona chahiye (original logic: Medium 10" warna pehli size). */
export function defaultSize(prices: Record<string, number>): string | undefined {
  const sizes = Object.keys(prices);
  return sizes.includes('Medium 10"') ? 'Medium 10"' : sizes[0];
}

/**
 * Item ki image: pehle admin ki upload ki hui image_url, warna "Deal N" ke liye
 * public/menu/deal_NN.png (flyer crops), warna null (placeholder dikhega).
 */
export function getImageSrc(item: Pick<MenuItem, 'name' | 'category' | 'image_url'>): string | null {
  if (item.image_url) return item.image_url;
  if (isDealCategory(item.category)) {
    const match = item.name.match(/deal\s*0*(\d{1,2})\b/i);
    if (match) {
      const n = Number(match[1]);
      if (n >= 1 && n <= 12) return `/menu/deal_${String(n).padStart(2, '0')}.png`;
    }
  }
  return null;
}

export function categoryEmoji(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('deal')) return '🔥';
  if (n.includes('pizza')) return '🍕';
  if (n.includes('burger')) return '🍔';
  if (n.includes('sandwich') || n.includes('steak')) return '🥪';
  if (n.includes('fries') || n.includes('roll')) return '🍟';
  if (n.includes('drink') || n.includes('beverage')) return '🥤';
  if (n.includes('dessert') || n.includes('sweet')) return '🍰';
  return '🍽️';
}
