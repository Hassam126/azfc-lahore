/**
 * Unsplash ki free photos (Unsplash License). Ye sirf tab dikhti hain jab item ki
 * apni photo (admin upload ya public/food) na ho. AZFC ki asli photos aane par in ki zaroorat nahi.
 */
const url = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;

const burgers = ['1697342773411-d1a356c4adaa', '1685381918549-6bbc1f2503de', '1703219342329-fce8488cf443', '1561758033-d89a9ad46330'];

const PHOTOS: Record<string, string[]> = {
  pizza: ['1564128442383-9201fcc740eb', '1589477500339-82aeb8718167', '1754799565151-e24cd6ea61e7', '1579751626657-72bc17010498'],
  burger: burgers,
  sandwich: ['1469648034646-7911874fe62b', '1703219342329-fce8488cf443'],
  fries: ['1682117650826-881357860ec9'],
  drink: ['1773188243488-702914547143'],
};

export function stockPhoto(kind: string, seed: number): string | null {
  const list = PHOTOS[kind];
  return list ? url(list[seed % list.length]) : null;
}
