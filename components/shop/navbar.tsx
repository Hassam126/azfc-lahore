'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogOut, Menu, Phone, Search, ShoppingBag, X } from 'lucide-react';
import { useShopData } from '@/lib/data';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { SITE, telHref } from '@/lib/site';
import { Container } from '@/components/ui/container';
import { Logo } from '@/components/ui/logo';
import { useAuth } from '@/components/auth/auth-provider';
import { useCart } from '@/components/shop/cart-context';

const links = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/deals', label: 'Deals' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const { settings } = useShopData();
  const { totalAmount, totalCount, openCart } = useCart();
  const { user, isAdmin, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const router = useRouter();
  const [query, setQuery] = useState('');

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    close();
    router.push(q ? `/menu?q=${encodeURIComponent(q)}` : '/menu');
  }

  const account = !loading && (
    <>
      {isAdmin && (
        <Link href="/admin" onClick={close} className="rounded-full px-3 py-2 text-sm font-bold text-brand hover:bg-surface-2">
          Admin
        </Link>
      )}
      {user ? (
        <button onClick={() => { close(); signOut(); }} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold hover:bg-surface-2">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      ) : (
        <Link href="/login" onClick={close} className="rounded-full px-3 py-2 text-sm font-bold hover:bg-surface-2">
          Login
        </Link>
      )}
    </>
  );

  return (
    <>
      <div className="bg-ink px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">
        Free home delivery in Lahore on orders over <span className="text-accent">{formatPrice(settings.min_order)}</span>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-background/95 backdrop-blur">
        <Container className="flex items-center justify-between gap-3 py-3">
          <Link href="/" onClick={close} className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-sm font-bold leading-tight sm:block">
              Pizza &amp; Fast Food
              <span className="block text-xs font-medium text-muted">Iqbal Town, Lahore</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-bold transition hover:bg-surface-2',
                  pathname === l.href && 'bg-surface-2 text-brand',
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <a href={telHref(SITE.phone)} className="hidden items-center gap-1.5 px-3 text-sm font-bold xl:flex">
              <Phone className="h-4 w-4 text-brand" /> {SITE.phone}
            </a>
            <div className="hidden items-center lg:flex">{account}</div>
            <button
              onClick={openCart}
              aria-label={`Open cart, ${totalCount} items`}
              className="flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">{formatPrice(totalAmount)}</span>
              {totalCount > 0 && <span key={totalCount} className="animate-pop rounded-full bg-accent px-2 text-xs text-ink">{totalCount}</span>}
            </button>
            <button onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open} className="rounded-full p-2 lg:hidden">
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </Container>

        {open && (
          <Container className="space-y-2 border-t border-line py-3 lg:hidden">
            <form onSubmit={onSearch} className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Fajita, Deal 5, Zinger..."
                className="w-full rounded-full border border-line bg-surface py-2.5 pl-9 pr-4 text-sm focus:border-brand focus:outline-none"
              />
            </form>
            <nav aria-label="Mobile" className="grid grid-cols-2 gap-2">
              {links.map((l) => (
                <Link key={l.label} href={l.href} onClick={close} className="rounded-xl bg-surface-2 py-2.5 text-center text-sm font-bold">
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="flex justify-center gap-2">{account}</div>
          </Container>
        )}
      </header>
    </>
  );
}
