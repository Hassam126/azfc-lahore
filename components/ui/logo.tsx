import { SITE } from '@/lib/site';

export function Logo() {
  if (SITE.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={SITE.logo} alt={SITE.fullName} className="h-11 w-auto" />;
  }
  return (
    <span className="inline-block -rotate-3 rounded-lg bg-brand px-3 py-1 font-display text-2xl font-black italic leading-none text-white shadow-[3px_3px_0_var(--accent)]">
      AZFC
    </span>
  );
}
