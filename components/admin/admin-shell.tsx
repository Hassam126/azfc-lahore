'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { ClipboardList, ExternalLink, Flame, LayoutDashboard, LogOut, Settings, ShieldAlert, Tags, Users, UtensilsCrossed } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button, ButtonLink } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { useAuth } from '@/components/auth/auth-provider';

const nav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { href: '/admin/products', label: 'Products', icon: UtensilsCrossed },
  { href: '/admin/deals', label: 'Deals', icon: Flame },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, isAdmin, loading, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-muted">Checking access…</div>;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-sm space-y-4 rounded-3xl border border-line bg-surface p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-brand" />
          <h1 className="text-xl font-bold">Access denied</h1>
          <p className="text-sm text-muted">Your account does not have admin permission.</p>
          <div className="flex justify-center gap-2">
            <ButtonLink href="/" variant="secondary">Go to website</ButtonLink>
            <Button variant="ghost" onClick={signOut}>Logout</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/admin" className="flex items-center gap-2">
            <Logo /> <span className="text-sm font-bold">Admin</span>
          </Link>
          <button onClick={signOut} aria-label="Logout" className="rounded-lg p-2 lg:hidden"><LogOut className="h-5 w-5" /></button>
        </div>

        <nav aria-label="Admin" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold transition',
                  active ? 'bg-brand text-white' : 'text-white/70 hover:bg-white/10',
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden space-y-2 border-t border-white/10 p-4 text-sm lg:block">
          <p className="truncate text-xs text-white/50">{profile?.full_name || user.email}</p>
          <Link href="/" className="flex items-center gap-2 hover:text-accent"><ExternalLink className="h-4 w-4" /> View website</Link>
          <button onClick={signOut} className="flex items-center gap-2 hover:text-accent"><LogOut className="h-4 w-4" /> Logout</button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
