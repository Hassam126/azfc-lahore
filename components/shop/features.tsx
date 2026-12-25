import { Banknote, Flame, PhoneCall, Truck } from 'lucide-react';
import { Container } from '@/components/ui/container';

const features = [
  { icon: Truck, title: 'Free home delivery', text: 'On orders above the minimum.' },
  { icon: Flame, title: 'Made to order', text: 'Cooked when your order arrives.' },
  { icon: PhoneCall, title: '24/7 AI ordering', text: 'Prefer talking? Our AI assistant takes your order.' },
  { icon: Banknote, title: 'Cash on delivery', text: 'Pay at your doorstep.' },
];

export function Features() {
  return (
    <section className="bg-accent py-3 text-ink">
      <Container className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-2">
            <Icon className="h-5 w-5 shrink-0" />
            <div>
              <h3 className="font-display text-base font-black uppercase leading-none">{title}</h3>
              <p className="hidden text-xs font-medium sm:block">{text}</p>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}
