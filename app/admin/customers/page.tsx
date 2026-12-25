'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';
import { isCancelled } from '@/lib/orders';
import { telHref } from '@/lib/site';
import { inputClass } from '@/components/ui/field';
import { ErrorBox, PageHeader } from '@/components/admin/page-header';

type Customer = { phone: string; name: string; orders: number; spent: number; last: string };

export default function AdminCustomersPage() {
  const [list, setList] = useState<Customer[] | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase
      .from('orders')
      .select('customer_name, customer_phone, total_amount, status, created_at')
      .order('created_at', { ascending: false })
      .limit(1000)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) return setError(error.message);
        const map = new Map<string, Customer>();
        for (const o of data ?? []) {
          const phone = String(o.customer_phone ?? '').replace(/[^+\d]/g, '');
          const c = map.get(phone) ?? { phone, name: o.customer_name, orders: 0, spent: 0, last: o.created_at };
          c.orders += 1;
          if (!isCancelled(o.status)) c.spent += o.total_amount;
          map.set(phone, c);
        }
        setList([...map.values()].sort((a, b) => b.spent - a.spent));
      });
    return () => {
      active = false;
    };
  }, []);

  const q = query.trim().toLowerCase();
  const visible = (list ?? []).filter((c) => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Customers" text="Everyone who has placed an order, grouped by mobile number." />
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or number…" aria-label="Search customers" className={`${inputClass} mt-6`} />
      <ErrorBox message={error} />
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="border-b border-line text-xs font-bold text-muted">
            <tr>{['Name', 'Mobile', 'Orders', 'Total spent', 'Last order'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">{list ? 'No customers yet.' : 'Loading…'}</td></tr>
            ) : (
              visible.map((c) => (
                <tr key={c.phone} className="border-b border-line/60 last:border-0">
                  <td className="px-4 py-3 font-bold">{c.name}</td>
                  <td className="px-4 py-3"><a href={telHref(c.phone)} className="text-brand">{c.phone}</a></td>
                  <td className="px-4 py-3">{c.orders}</td>
                  <td className="px-4 py-3 font-bold">{formatPrice(c.spent)}</td>
                  <td className="px-4 py-3 text-muted">{new Date(c.last).toLocaleDateString('en-GB')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
