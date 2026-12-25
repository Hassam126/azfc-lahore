'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { ExternalLink, LayoutDashboard, LogOut, ShieldAlert, UtensilsCrossed } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button, ButtonLink } from '@/components/ui/button';
import { useAuth } from '@/components/auth/auth-provider';

const nav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: UtensilsCrossed },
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
        <div className="max-w-sm space-y-4 rounded-2xl border border-line bg-surface p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-flame" />
          <h1 className="text-xl font-bold">Access denied</h1>
          <p className="text-sm text-muted">Aap ke account ke paas admin ki ijazat nahi hai.</p>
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
      <aside className="border-b border-line bg-surface lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:flex-col lg:items-stretch lg:gap-6 lg:py-5">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="rounded-lg bg-brand px-2.5 py-1 text-lg font-black tracking-tighter text-black">AZFC</span>
            <span className="text-sm font-bold">Admin</span>
          </Link>

          <nav aria-label="Admin" className="flex gap-1 lg:flex-col">
            {nav.map(({ href, label, icon: Icon }) => {
              const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition',
                    active ? 'bg-brand text-black' : 'text-neutral-300 hover:bg-surface-2',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline lg:inline">{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden space-y-2 border-t border-line pt-4 lg:block">
            <p className="truncate text-xs text-muted">{profile?.full_name || user.email}</p>
            <Link href="/" className="flex items-center gap-2 text-sm text-neutral-300 hover:text-brand">
              <ExternalLink className="h-4 w-4" /> View website
            </Link>
            <button onClick={signOut} className="flex items-center gap-2 text-sm text-neutral-300 hover:text-brand">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
          <button onClick={signOut} aria-label="Logout" className="rounded-lg p-2 text-muted hover:bg-surface-2 lg:hidden">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
