'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MailCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Field, inputClass } from '@/components/ui/field';

export function SignupForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password kam az kam 8 characters ka hona chahiye.');
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim(), phone: phone.trim() } },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (data.session) router.replace('/');
    else setNeedsConfirm(true); // Supabase mein email confirmation on ho to
  }

  if (needsConfirm) {
    return (
      <div className="space-y-3 rounded-2xl border border-emerald-700 bg-emerald-950/50 p-6 text-center">
        <MailCheck className="mx-auto h-10 w-10 text-emerald-400" />
        <h2 className="text-lg font-bold">Check your email</h2>
        <p className="text-sm text-neutral-300">
          Humne <strong>{email}</strong> par confirmation link bheja hai. Link kholne ke baad login karein.
        </p>
        <Link href="/login" className="inline-block text-sm font-semibold text-brand hover:underline">Go to login</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Full name" htmlFor="name">
        <input id="name" required autoComplete="name" value={fullName}
          onChange={(e) => setFullName(e.target.value)} className={inputClass} placeholder="Bilal Ahmed" />
      </Field>
      <Field label="Mobile number" htmlFor="phone">
        <input id="phone" type="tel" required autoComplete="tel" inputMode="tel" value={phone}
          pattern="[0-9+\- ]{10,15}" title="Valid mobile number likhein, e.g. 0300-1234567"
          onChange={(e) => setPhone(e.target.value)} className={inputClass} placeholder="0300-1234567" />
      </Field>
      <Field label="Email" htmlFor="email">
        <input id="email" type="email" required autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="you@example.com" />
      </Field>
      <Field label="Password" htmlFor="password" hint="Kam az kam 8 characters.">
        <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password}
          onChange={(e) => setPassword(e.target.value)} className={inputClass} placeholder="••••••••" />
      </Field>
      {error && (
        <p role="alert" className="rounded-xl border border-red-800 bg-red-950/50 p-3 text-sm text-red-300">{error}</p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? 'Creating account…' : 'Create account'}
      </Button>
      <p className="text-center text-sm text-muted">
        Pehle se account hai?{' '}
        <Link href="/login" className="font-semibold text-brand hover:underline">Login</Link>
      </p>
    </form>
  );
}
