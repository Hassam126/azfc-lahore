export const ORDER_STATUSES = ['NEW', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'] as const;

export const statusLabel = (s: string | null) => (s ?? 'UNKNOWN').replace(/_/g, ' ');

export const isCancelled = (s: string | null) => /^(cancelled|canceled|rejected)$/i.test(s ?? '');

export function statusStyle(status: string | null) {
  const s = (status ?? '').toUpperCase();
  if (s === 'NEW') return 'bg-accent/30 text-amber-900';
  if (s === 'DELIVERED' || s === 'COMPLETED') return 'bg-emerald-100 text-emerald-800';
  if (isCancelled(s)) return 'bg-red-100 text-red-800';
  return 'bg-sky-100 text-sky-800';
}
