import { Clock, PhoneCall, ShieldCheck, Truck } from 'lucide-react';
import { Container } from '@/components/ui/container';

const features = [
  { icon: Truck, title: 'Free home delivery', text: 'Across Lahore on orders above the minimum.' },
  { icon: Clock, title: 'Hot & on time', text: 'Made fresh the moment you order.' },
  { icon: PhoneCall, title: '24/7 AI ordering', text: 'Prefer talking? Our AI assistant takes your order.' },
  { icon: ShieldCheck, title: 'Cash on delivery', text: 'Pay at your doorstep, no card needed.' },
];

export function Features() {
  return (
    <section className="py-14">
      <Container>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-line bg-surface p-5">
              <span className="mb-3 inline-flex rounded-xl bg-brand/10 p-2.5 text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
