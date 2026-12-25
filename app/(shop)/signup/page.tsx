import type { Metadata } from 'next';
import { SignupForm } from '@/components/auth/signup-form';
import { Container } from '@/components/ui/container';

export const metadata: Metadata = { title: 'Sign up | AZFC Pizza & Fast Food' };

export default function SignupPage() {
  return (
    <Container className="max-w-md py-12">
      <h1 className="mb-1 font-display text-2xl font-black uppercase">Create your account</h1>
      <p className="mb-6 text-sm text-muted">Fast checkout aur order tracking ke liye account banayein.</p>
      <div className="rounded-3xl border border-line bg-surface p-6 shadow-xl shadow-ink/5">
        <SignupForm />
      </div>
    </Container>
  );
}
