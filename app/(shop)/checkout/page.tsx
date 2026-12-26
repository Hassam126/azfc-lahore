import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/shop/checkout-form';
import { PageBanner } from '@/components/shop/page-banner';

export const metadata: Metadata = { title: 'Checkout | AZFC Pizza & Fast Food' };

export default function CheckoutPage() {
  return (
    <>
      <PageBanner title="Checkout" text="Enter your delivery details. Pay cash on delivery." />
      <CheckoutForm />
    </>
  );
}
