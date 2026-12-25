import type { Metadata } from 'next';
import { DealsList } from '@/components/shop/deals-list';
import { PageBanner } from '@/components/shop/page-banner';

export const metadata: Metadata = { title: 'Deals | AZFC Pizza & Fast Food' };

export default function DealsPage() {
  return (
    <>
      <PageBanner title="Deals" text="Pizza, burger aur drink ke combos, ek saath sasti qeemat mein." />
      <DealsList />
    </>
  );
}
