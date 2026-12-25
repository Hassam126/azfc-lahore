'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';
import { ORDER_STATUSES, statusLabel, statusStyle } from '@/lib/orders';
import { telHref } from '@/lib/site';
import type { CartItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ErrorBox, PageHeader } from '@/components/admin/page-header';

type Order = {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  items: CartItem[] | null;
  total_amount: number;
  status: string | null;
  notes: string | null;
  created_at: string;
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState('ALL');
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let active = true;
    supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setError(error.message);
        else setOrders((data ?? []) as Order[]);
      });
    return () => {
      active = false;
    };
  }, [version]);

  // Refresh the list automatically every 20 seconds.
  useEffect(() => {
    const timer = setInterval(refresh, 20000);
    return () => clearInterval(timer);
  }, [refresh]);

  async function setStatus(order: Order, status: string) {
    setError(null);
    const { data, error } = await supabase.from('orders').update({ status }).eq('id', order.id).select('id');
    if (error) setError(error.message);
    else if (!data?.length) setError('Could not save the status. Check the UPDATE policy (RLS) on the orders table in Supabase.');
    refresh();
  }

  const visible = (orders ?? []).filter((o) => filter === 'ALL' || o.status === filter);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Orders" text="Newest orders first. Change the status here.">
        <Button variant="secondary" size="sm" onClick={refresh}><RefreshCw className="h-4 w-4" /> Refresh</Button>
      </PageHeader>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto">
        {['ALL', ...ORDER_STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn('shrink-0 rounded-full border px-4 py-2 text-sm font-bold', filter === s ? 'border-brand bg-brand text-white' : 'border-line bg-surface')}
          >
            {statusLabel(s)}
          </button>
        ))}
      </div>

      <ErrorBox message={error} />

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {!orders ? (
          !error && <p className="text-muted">Loading…</p>
        ) : visible.length === 0 ? (
          <p className="rounded-2xl border border-line bg-surface p-10 text-center text-muted xl:col-span-2">No orders found.</p>
        ) : (
          visible.map((o) => (
            <article key={o.id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono font-bold text-brand">{o.order_number}</p>
                <span className={cn('rounded-full px-3 py-1 text-xs font-bold', statusStyle(o.status))}>{statusLabel(o.status)}</span>
              </div>
              <p className="mt-2 font-bold">
                {o.customer_name} <a href={telHref(o.customer_phone ?? '')} className="ml-2 font-medium text-brand">{o.customer_phone}</a>
              </p>
              <p className="text-sm text-muted">{o.delivery_address}</p>
              <ul className="my-3 border-y border-line py-2 text-sm">
                {(o.items ?? []).map((i) => (
                  <li key={i.key} className="flex justify-between gap-3">
                    <span>{i.qty} × {i.name} <span className="text-muted">({i.size})</span></span>
                    <span>{formatPrice(i.price * i.qty)}</span>
                  </li>
                ))}
              </ul>
              {o.notes && <p className="mb-2 rounded-lg bg-accent/20 p-2 text-sm">Note: {o.notes}</p>}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">{new Date(o.created_at).toLocaleString('en-GB')}</p>
                <p className="text-lg font-extrabold">{formatPrice(o.total_amount)}</p>
                <select
                  value={o.status ?? ''}
                  onChange={(e) => setStatus(o, e.target.value)}
                  aria-label={`Status of ${o.order_number}`}
                  className="rounded-full border border-line bg-surface px-3 py-2 text-sm font-bold"
                >
                  {o.status && !(ORDER_STATUSES as readonly string[]).includes(o.status) && <option value={o.status}>{o.status}</option>}
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                </select>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
