'use client';

import { Clock, Flame, MapPin, PhoneCall, Truck } from 'lucide-react';
import { useShopData } from '@/lib/data';
import { formatPrice, isDealCategory } from '@/lib/format';
import { Button, ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { FoodImage } from '@/components/shop/food-image';

export function Hero() {
  const { menu, branches, settings } = useShopData();
  const showcase = menu.filter((m) => isDealCategory(m.category)).slice(0, 3);
  const areas = branches.map((b) => b.name).join(' • ');

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-flame/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-brand/10 blur-3xl" />

      <Container className="relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:py-20">
        <div>
          {areas && (
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
              <Flame className="h-3.5 w-3.5" /> {areas}
            </span>
          )}
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Hot, cheesy &amp; <span className="text-brand">delivered fast</span> across Lahore.
          </h1>
          <p className="mt-4 max-w-lg text-base text-neutral-300 sm:text-lg">
            Fresh pizzas, burgers, sandwiches and loaded fries made to order. Order online in 30 seconds
            or talk to our 24/7 AI Order Assistant.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/menu" size="lg">
              Order Now
            </ButtonLink>
            <ButtonLink href="/menu?category=Deals" variant="flame" size="lg">
              View Deals
            </ButtonLink>
            <Button
              variant="secondary"
              size="lg"
              onClick={() =>
                // TODO (teammate): yahan Vapi Live Call SDK connect hoga.
                alert('AI Voice Agent Demo: Step 6 mein hum yahan Vapi Live Call SDK connect karenge!')
              }
            >
              <PhoneCall className="h-4 w-4" /> Order via AI Call
            </Button>
          </div>

          <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="flex items-center gap-1.5 text-muted"><Clock className="h-4 w-4 text-brand" /> Delivery</dt>
              <dd className="mt-0.5 font-bold">{settings.delivery_time}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-muted"><Truck className="h-4 w-4 text-brand" /> Free over</dt>
              <dd className="mt-0.5 font-bold">{formatPrice(settings.min_order)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-muted"><MapPin className="h-4 w-4 text-brand" /> Branches</dt>
              <dd className="mt-0.5 font-bold">{branches.length || '—'}</dd>
            </div>
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          {showcase.length > 0 ? (
            <div className="grid grid-cols-3 items-center gap-3 sm:gap-4">
              {showcase.map((item, i) => (
                <div
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/50 ${
                    i === 1 ? 'scale-110 border-brand/50' : i === 0 ? '-rotate-3' : 'rotate-3'
                  }`}
                >
                  <FoodImage item={item} className="aspect-square w-full" />
                  <p className="truncate px-2 py-1.5 text-center text-xs font-semibold">{item.name}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex aspect-square max-h-96 items-center justify-center rounded-3xl border border-line bg-surface text-[8rem]">
              🍕
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
