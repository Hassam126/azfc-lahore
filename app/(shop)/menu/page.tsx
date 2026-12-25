import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MenuBrowser } from '@/components/shop/menu-browser';

export const metadata: Metadata = {
  title: 'Menu | AZFC Pizza & Fast Food',
  description: 'Browse AZFC’s pizzas, burgers, sandwiches, loaded fries and deals.',
};

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-muted">Loading menu…</div>}>
      <MenuBrowser />
    </Suspense>
  );
}
