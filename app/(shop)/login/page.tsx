import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/login-form';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = { title: 'Login | AZFC Pizza & Fast Food' };

export default function LoginPage() {
  return (
    <Container className="max-w-md py-12">
      <h1 className="mb-1 text-3xl font-extrabold tracking-tight">Welcome back</h1>
      <p className="mb-6 text-sm text-muted">Login karke apna order aur account manage karein.</p>
      <div className="rounded-2xl border border-line bg-surface p-6">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </Container>
  );
}
