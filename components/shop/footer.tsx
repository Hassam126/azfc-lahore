'use client';

import Link from 'next/link';
import { MapPin, Phone } from 'lucide-react';
import { useShopData } from '@/lib/data';
import { Container } from '@/components/ui/container';

export function Footer() {
  const { settings, branches } = useShopData();

  return (
    <footer id="contact" className="mt-20 border-t border-line bg-surface">
      <Container className="grid gap-10 py-12 md:grid-cols-3">
        <div>
          <span className="inline-block rounded-lg bg-brand px-3 py-1.5 text-xl font-black tracking-tighter text-black">
            AZFC
          </span>
          <p className="mt-3 text-sm font-semibold">{settings.restaurant_name}</p>
          <p className="mt-1 text-sm text-muted">{settings.tagline}</p>
          {settings.contact_phone && (
            <a
              href={`tel:${settings.contact_phone}`}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand"
            >
              <Phone className="h-4 w-4" /> {settings.contact_phone}
            </a>
          )}
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">Quick links</h3>
          <ul className="space-y-2 text-sm text-neutral-300">
            <li><Link href="/" className="hover:text-brand">Home</Link></li>
            <li><Link href="/menu" className="hover:text-brand">Full Menu</Link></li>
            <li><Link href="/menu?category=Deals" className="hover:text-brand">Special Deals</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">Our branches</h3>
          {branches.length === 0 ? (
            <p className="text-sm text-muted">Branch details coming soon.</p>
          ) : (
            <ul className="space-y-4 text-sm">
              {branches.map((b) => (
                <li key={b.id}>
                  <p className="font-semibold">{b.name}</p>
                  <p className="mt-0.5 flex items-start gap-1.5 text-muted">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {b.address}
                  </p>
                  <a href={`tel:${b.phone_primary}`} className="mt-0.5 flex items-center gap-1.5 text-muted hover:text-brand">
                    <Phone className="h-3.5 w-3.5 shrink-0" /> {b.phone_primary}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      <div className="border-t border-line py-4">
        <Container className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p>© {settings.restaurant_name}. All rights reserved.</p>
          <Link href="/counter" className="hover:text-foreground">Staff: Counter Screen →</Link>
        </Container>
      </div>
    </footer>
  );
}
