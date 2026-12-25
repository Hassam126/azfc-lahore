import type { Metadata } from 'next';
import { ExternalLink, MapPin, Phone } from 'lucide-react';
import { PageBanner } from '@/components/shop/page-banner';
import { Container } from '@/components/ui/container';
import { SITE, mapHref, telHref } from '@/lib/site';

export const metadata: Metadata = { title: 'Contact | AZFC Pizza & Fast Food' };

const cards = [
  { icon: Phone, title: 'Call us', text: SITE.phone, href: telHref(SITE.phone) },
  { icon: MapPin, title: 'Visit us', text: SITE.address, href: mapHref },
  { icon: ExternalLink, title: 'Facebook', text: 'AZFC Pizza & Fast Food', href: SITE.facebook },
];

export default function ContactPage() {
  return (
    <>
      <PageBanner title="Contact" text="Order, sawal ya shikayat: humein call karein ya Iqbal Town aayein." />
      <Container className="grid gap-6 py-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {cards.map(({ icon: Icon, title, text, href }) => (
            <a key={title} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
              className="flex animate-rise items-center gap-4 rounded-3xl border border-line bg-surface p-5 transition hover:-translate-y-1 hover:border-brand hover:shadow-lg">
              <span className="rounded-full bg-brand p-3 text-white"><Icon className="h-5 w-5" /></span>
              <span>
                <span className="block font-display text-2xl font-black uppercase leading-none">{title}</span>
                <span className="text-sm text-muted">{text}</span>
              </span>
            </a>
          ))}
        </div>
        <iframe
          title="AZFC location"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(SITE.address)}&output=embed`}
          loading="lazy"
          className="min-h-96 w-full rounded-3xl border border-line"
        />
      </Container>
    </>
  );
}
