'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogOut, MapPin, Menu, Search, ShieldCheck, ShoppingCart, X } from 'lucide-react';
import { useShopData } from '@/lib/data';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Container } from '@/components/ui/container';
import { useAuth } from '@/components/auth/auth-provider';
import { useCart } from '@/components/shop/cart-context';

const links = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/menu?category=Deals', label: 'Deals' },
  { href: '/#contact', label: 'Contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, branches } = useShopData();
  const { totalAmount, totalCount, openCart, selectedBranch, setSelectedBranch } = useCart();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setMobileOpen(false);
    router.push(q ? `/menu?q=${encodeURIComponent(q)}` : '/menu');
  }

  return (
    <>
      <div className="bg-flame px-4 py-2 text-center text-xs font-semibold tracking-wide text-white sm:text-sm">
        🔥 FREE HOME DELIVERY IN LAHORE (Min. Order {formatPrice(settings.min_order)}) • Hot & Fresh from AZFC!
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <Container className="flex items-center justify-between gap-3 py-3">
          <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
            <span className="rounded-lg bg-brand px-3 py-1.5 text-xl font-black tracking-tighter text-black">
              AZFC
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-base font-bold">{settings.restaurant_name}</span>
              <span className="block text-xs text-muted">{settings.tagline}</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {links.map((l) => {
              const active = l.href === '/' ? pathname === '/' : l.label === 'Menu' && pathname.startsWith('/menu');
              return (
                <Link
                  key={l.label}
                  href={l.href}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-surface-2',
                    active ? 'text-brand' : 'text-neutral-300',
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {branches.length > 0 && (
              <label className="hidden items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-1.5 md:flex">
                <MapPin className="h-4 w-4 shrink-0 text-brand" />
                <span className="sr-only">Select branch</span>
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(Number(e.target.value))}
                  className="max-w-36 bg-transparent text-sm focus:outline-none"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id} className="bg-neutral-900">
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {!authLoading &&
              (user ? (
                <div className="hidden items-center gap-1 md:flex">
                  {isAdmin && (
                    <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-surface-2">
                      <ShieldCheck className="h-4 w-4" /> Admin
                    </Link>
                  )}
                  <button onClick={signOut} aria-label="Logout" title="Logout" className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-foreground">
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link href="/login" className="hidden rounded-lg border border-line px-3.5 py-2 text-sm font-semibold hover:bg-surface-2 md:inline-flex">
                  Login
                </Link>
              ))}

            <button
              onClick={openCart}
              aria-label={`Open cart, ${totalCount} items`}
              className="flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 font-bold text-black transition hover:bg-yellow-300 sm:px-4"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">{formatPrice(totalAmount)}</span>
              {totalCount > 0 && (
                <span className="rounded-full bg-flame px-2 py-0.5 text-xs text-white">{totalCount}</span>
              )}
            </button>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="rounded-lg border border-line bg-surface-2 p-2 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </Container>

        {mobileOpen && (
          <div className="border-t border-line lg:hidden">
            <Container className="space-y-3 py-4">
              <form onSubmit={onSearch} className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Fajita, Deal 5, Zinger..."
                  className="w-full rounded-xl border border-line bg-background py-2.5 pl-9 pr-4 text-sm focus:border-brand focus:outline-none"
                />
              </form>
              <nav aria-label="Mobile" className="grid grid-cols-2 gap-2">
                {links.map((l) => (
                  <Link
                    key={l.label}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-surface-2 px-3 py-2.5 text-center text-sm font-semibold"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
              {!authLoading && (
                <div className="grid grid-cols-2 gap-2">
                  {user ? (
                    <>
                      {isAdmin && (
                        <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg bg-brand/10 px-3 py-2.5 text-center text-sm font-semibold text-brand">
                          Admin Panel
                        </Link>
                      )}
                      <button onClick={() => { setMobileOpen(false); signOut(); }} className="rounded-lg border border-line px-3 py-2.5 text-sm font-semibold">
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" onClick={() => setMobileOpen(false)} className="rounded-lg border border-line px-3 py-2.5 text-center text-sm font-semibold">Login</Link>
                      <Link href="/signup" onClick={() => setMobileOpen(false)} className="rounded-lg bg-brand px-3 py-2.5 text-center text-sm font-bold text-black">Sign up</Link>
                    </>
                  )}
                </div>
              )}
              {branches.length > 0 && (
                <label className="flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2">
                  <MapPin className="h-4 w-4 shrink-0 text-brand" />
                  <span className="sr-only">Select branch</span>
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(Number(e.target.value))}
                    className="w-full bg-transparent text-sm focus:outline-none"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id} className="bg-neutral-900">
                        {b.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </Container>
          </div>
        )}
      </header>
    </>
  );
}
