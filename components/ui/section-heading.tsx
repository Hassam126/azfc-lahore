import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
};

export function SectionHeading({ title, subtitle, href, linkLabel = 'View all' }: Props) {
  return (
    <div className="reveal mb-6">
      <div className="flex items-center gap-3">
        <h2 className="border-l-4 border-brand pl-3 font-display text-2xl font-black uppercase leading-none">{title}</h2>
        <span aria-hidden className="h-px flex-1 bg-line" />
        {href && (
          <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand hover:underline">
            {linkLabel} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      {subtitle && <p className="mt-1.5 pl-4 text-sm text-muted">{subtitle}</p>}
    </div>
  );
}
