'use client';

import { useEffect, useRef, useState } from 'react';
import Vapi from '@vapi-ai/web';
import { Clock, Phone, PhoneCall, PhoneOff, Truck } from 'lucide-react';
import { useShopData } from '@/lib/data';
import { formatPrice, getImageSrc, isDealCategory } from '@/lib/format';
import { SITE, telHref } from '@/lib/site';
import { Button, ButtonLink, buttonStyles } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { FoodImage } from '@/components/shop/food-image';

export function Hero() {
  const { menu, settings } = useShopData();
  const showcase = menu.filter((m) => isDealCategory(m.category) && getImageSrc(m)).slice(0, 2);

  const vapiRef = useRef<Vapi | null>(null);
  const [callStatus, setCallStatus] = useState<'idle' | 'connecting' | 'active'>('idle');

  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    if (!publicKey) return;

    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;

    vapi.on('call-start', () => setCallStatus('active'));
    vapi.on('call-end', () => setCallStatus('idle'));
    vapi.on('error', (err) => {
      console.error('Vapi error:', err);
      setCallStatus('idle');
    });

    return () => {
      vapi.stop();
    };
  }, []);

  const handleAiCall = async () => {
    const vapi = vapiRef.current;
    const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

    if (!vapi || !assistantId) {
      alert('Vapi keys are missing in Vercel Environment Variables.');
      return;
    }

    if (callStatus === 'active' || callStatus === 'connecting') {
      vapi.stop();
      setCallStatus('idle');
      return;
    }

    try {
      setCallStatus('connecting');
      await vapi.start(assistantId);
    } catch (err) {
      console.error('Failed to start Vapi call:', err);
      setCallStatus('idle');
    }
  };

  return (
    <>
      <section className="overflow-hidden bg-brand text-white">
        <Container className="grid items-center gap-6 py-8 sm:gap-10 sm:py-12 lg:grid-cols-2 lg:py-12">
          <div>
            <p className="mb-4 inline-block animate-rise rounded-full bg-accent px-4 py-1 text-sm font-bold text-ink">{settings.tagline}</p>
            <h1 className="animate-rise font-display text-4xl font-black uppercase leading-none sm:text-5xl">
              Pizza, zinger <span className="text-accent">& deals</span> at your door.
            </h1>
            <p className="mt-4 max-w-md animate-rise [animation-delay:150ms] text-base text-white/85 sm:mt-5 sm:text-lg">
              Fresh from our Iqbal Town kitchen. Order online and pay cash on delivery, or talk to our 24/7 AI Order Assistant.
            </p>
            <div className="mt-6 grid animate-rise grid-cols-2 gap-2.5 [animation-delay:250ms] sm:mt-7 sm:flex sm:flex-wrap sm:gap-3">
              <ButtonLink href="/menu" variant="secondary" size="lg">Order now</ButtonLink>
              <ButtonLink href="/deals" variant="flame" size="lg">See deals</ButtonLink>
              <Button
                variant="secondary"
                size="lg"
                className="col-span-2 sm:col-auto"
                onClick={handleAiCall}
                disabled={callStatus === 'connecting'}
              >
                {callStatus === 'active' ? (
                  <>
                    <PhoneOff className="h-4 w-4" /> End AI Call
                  </>
                ) : callStatus === 'connecting' ? (
                  <>
                    <PhoneCall className="h-4 w-4 animate-pulse" /> Connecting...
                  </>
                ) : (
                  <>
                    <PhoneCall className="h-4 w-4" /> Order via AI Call
                  </>
                )}
              </Button>
              <div className="hidden sm:block">
                <a href={telHref(SITE.phone)} className={buttonStyles({ variant: 'ghost', size: 'lg', className: 'text-white hover:bg-white/10 hover:text-white' })}>
                  <Phone className="h-4 w-4" /> Call us
                </a>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold sm:mt-8 sm:gap-6 sm:text-sm">
              <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-accent" /> {settings.delivery_time}</span>
              <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-accent" /> Free over {formatPrice(settings.min_order)}</span>
            </div>
          </div>

          {showcase.length > 0 && (
            <div className="relative mx-auto hidden w-full max-w-lg items-center justify-center lg:flex">
              {showcase.map((item, i) => (
                <div
                  key={item.id}
                  className={`w-3/5 animate-float rounded-3xl ${i ? '[animation-delay:-2.5s]' : ''} bg-white p-3 shadow-2xl shadow-black/30 ${i === 0 ? 'z-10 -rotate-6' : '-ml-10 translate-y-8 rotate-6'}`}
                >
                  <FoodImage item={item} className="aspect-square w-full rounded-2xl" />
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>
      <div aria-hidden className="overflow-hidden bg-accent py-2 font-display text-xl font-black uppercase text-ink">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          {[0, 1].map((n) => (
            <span key={n}>{'Pizza ★ Zinger ★ Burgers ★ Deals ★ Free home delivery ★ '.repeat(3)}</span>
          ))}
        </div>
      </div>
    </>
  );
}