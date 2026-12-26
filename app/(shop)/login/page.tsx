import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/login-form';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = {
  title: 'Admin login | AZFC Pizza & Fast Food',
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <Container className="max-w-md py-12">
      <h1 className="mb-1 font-display text-2xl font-black uppercase">Admin login</h1>
      <p className="mb-6 text-sm text-muted">Sign in to manage the AZFC menu, deals and orders.</p>
      <div className="rounded-3xl border border-line bg-surface p-6 shadow-xl shadow-ink/5">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </Container>
  );
}
