import type { ReactNode } from 'react';
import { CartProvider } from '@/components/shop/cart-context';
import { CartDrawer } from '@/components/shop/cart-drawer';
import { Footer } from '@/components/shop/footer';
import { Navbar } from '@/components/shop/navbar';

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
