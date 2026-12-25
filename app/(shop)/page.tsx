import { CategoryGrid } from '@/components/shop/category-grid';
import { Features } from '@/components/shop/features';
import { Hero } from '@/components/shop/hero';
import { PopularProducts, SpecialDeals } from '@/components/shop/product-section';

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <SpecialDeals />
      <PopularProducts />
      <Features />
    </>
  );
}
