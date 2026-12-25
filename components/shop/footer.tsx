'use client';

import Link from 'next/link';
import { MapPin, Phone } from 'lucide-react';
import { useShopData } from '@/lib/data';
import { SITE, mapHref, telHref } from '@/lib/site';
import { Container } from '@/components/ui/container';
import { Logo } from '@/components/ui/logo';

export function Footer() {
  const { settings } = useShopData();

  return (
    <footer id="contact" className="mt-auto bg-ink text-white">
      <Container className="grid gap-4 py-6 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-2 font-bold">{settings.restaurant_name}</p>
          <p className="mt-1 text-sm text-white/60">{settings.tagline}</p>
        </div>
        <div>
          <h3 className="mb-1.5 font-display text-base font-black uppercase text-accent">Visit or call</h3>
          <a href={mapHref} target="_blank" rel="noreferrer" className="flex items-start gap-2 text-sm hover:text-accent">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {SITE.address}
          </a>
          <a href={telHref(SITE.phone)} className="mt-1.5 flex items-center gap-2 text-sm hover:text-accent">
            <Phone className="h-4 w-4" /> {SITE.phone}
          </a>
        </div>
        <div>
          <h3 className="mb-1.5 font-display text-base font-black uppercase text-accent">Explore</h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <li><Link href="/menu" className="hover:text-accent">Full menu</Link></li>
            <li><Link href="/deals" className="hover:text-accent">Deals</Link></li>
            <li><a href={SITE.facebook} target="_blank" rel="noreferrer" className="hover:text-accent">Facebook page</a></li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10 py-2 text-center text-xs text-white/50">
        © {settings.restaurant_name} ·{' '}
        <Link href="/counter" className="hover:text-accent">Staff: Counter Screen →</Link>
      </div>
    </footer>
  );
}
