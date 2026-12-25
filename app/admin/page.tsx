'use client';

import { useEffect, useState } from 'react';
import { ClipboardList, Package, Wallet, BellRing } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';

type OrderRow = {
  id: number;
  order_number: string;
  customer_name: string;
  total_amount: number;
  status: string | null;
  source: string | null;
  created_at: string;
};

type Stats = {
  todayOrders: number;
  todayRevenue: number;
  newOrders: number;
  products: number;
  byStatus: Record<string, number>;
  recent: OrderRow[];
};

const CANCELLED = new Set(['CANCELLED', 'CANCELED', 'REJECTED']);

async function loadStats(): Promise<Stats> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [ordersRes, productsRes] = await Promise.all([
    supabase
      .from('orders')
      .select('id, order_number, customer_name, total_amount, status, source, created_at')
      .order('created_at', { ascending: false })
      .limit(500),
    supabase.from('menu_items').select('id', { count: 'exact', head: true }),
  ]);
  if (ordersRes.error) throw new Error(ordersRes.error.message);

  const orders = (ordersRes.data ?? []) as OrderRow[];
  const today = orders.filter((o) => new Date(o.created_at) >= startOfToday);
  const byStatus: Record<string, number> = {};
  for (const o of orders) {
    const s = (o.status ?? 'UNKNOWN').toUpperCase();
    byStatus[s] = (byStatus[s] ?? 0) + 1;
  }

  return {
    todayOrders: today.length,
    todayRevenue: today
      .filter((o) => !CANCELLED.has((o.status ?? '').toUpperCase()))
      .reduce((sum, o) => sum + o.total_amount, 0),
    newOrders: byStatus.NEW ?? 0,
    products: productsRes.count ?? 0,
    byStatus,
    recent: orders.slice(0, 8),
  };
}

const statusStyle = (status: string | null) => {
  switch ((status ?? '').toUpperCase()) {
    case 'NEW':
      return 'bg-brand/15 text-brand';
    case 'DELIVERED':
    case 'COMPLETED':
      return 'bg-emerald-500/15 text-emerald-400';
    case 'CANCELLED':
    case 'CANCELED':
    case 'REJECTED':
      return 'bg-red-500/15 text-red-400';
    default:
      return 'bg-sky-500/15 text-sky-400';
  }
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadStats()
      .then((s) => active && setStats(s))
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  const cards = stats && [
    { label: "Today's orders", value: stats.todayOrders, icon: ClipboardList },
    { label: "Today's revenue", value: formatPrice(stats.todayRevenue), icon: Wallet },
    { label: 'New orders', value: stats.newOrders, icon: BellRing },
    { label: 'Products', value: stats.products, icon: Package },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Dashboard</h1>
      <p className="mt-1 text-sm text-muted">Restaurant ka overview.</p>

      {error ? (
        <p className="mt-6 rounded-xl border border-red-900 bg-red-950/40 p-4 text-sm text-red-300">
          Data load nahi ho saka: {error}
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {(cards ?? Array.from({ length: 4 }, () => null)).map((c, i) =>
              c ? (
                <div key={c.label} className="rounded-2xl border border-line bg-surface p-5">
                  <c.icon className="h-5 w-5 text-brand" />
                  <p className="mt-3 text-2xl font-extrabold">{c.value}</p>
                  <p className="text-sm text-muted">{c.label}</p>
                </div>
              ) : (
                <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface-2" />
              ),
            )}
          </div>

          {stats && Object.keys(stats.byStatus).length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {Object.entries(stats.byStatus).map(([status, count]) => (
                <span key={status} className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(status)}`}>
                  {status} • {count}
                </span>
              ))}
            </div>
          )}

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold">Recent orders</h2>
            <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {!stats ? (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">Loading…</td></tr>
                  ) : stats.recent.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">Abhi koi order nahi.</td></tr>
                  ) : (
                    stats.recent.map((o) => (
                      <tr key={o.id} className="border-b border-line/60 last:border-0">
                        <td className="px-4 py-3 font-mono font-semibold text-brand">{o.order_number}</td>
                        <td className="px-4 py-3">{o.customer_name}</td>
                        <td className="px-4 py-3">{formatPrice(o.total_amount)}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle(o.status)}`}>
                            {o.status ?? '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted">{new Date(o.created_at).toLocaleString('en-GB')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
