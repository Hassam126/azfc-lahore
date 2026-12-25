'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { deleteProductImage } from '@/lib/storage';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import type { MenuItem } from '@/lib/types';
import { isDealCategory } from '@/lib/format';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { inputClass } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { FoodImage } from '@/components/shop/food-image';
import { ProductForm } from '@/components/admin/product-form';

type FormState = { product: MenuItem | null; nonce: number } | null;

export function ProductManager({ dealsOnly = false }: { dealsOnly?: boolean }) {
  const inScope = useCallback((category: string) => isDealCategory(category) === dealsOnly, [dealsOnly]);
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [categoryNames, setCategoryNames] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState<FormState>(null);
  const [toDelete, setToDelete] = useState<MenuItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [itemsRes, catsRes] = await Promise.all([
        supabase.from('menu_items').select('*').order('id', { ascending: false }),
        supabase.from('categories').select('name').order('sort_order'),
      ]);
      if (!active) return;
      if (itemsRes.error) return setError(itemsRes.error.message);
      const all = (itemsRes.data ?? []) as MenuItem[];
      const list = all.filter((i) => inScope(i.category));
      setItems(list);
      const fromTable = (catsRes.data ?? []).map((c: { name: string }) => c.name);
      const names = (fromTable.length ? fromTable : [...new Set(all.map((i) => i.category))]).filter(inScope);
      setCategoryNames(dealsOnly && names.length === 0 ? ['Deals'] : names);
    })();
    return () => {
      active = false;
    };
  }, [version, inScope, dealsOnly]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter(
      (i) =>
        (filter === 'all' || i.category === filter) &&
        (!q || i.name.toLowerCase().includes(q) || (i.description ?? '').toLowerCase().includes(q)),
    );
  }, [items, query, filter]);

  async function toggleAvailability(item: MenuItem) {
    const next = !item.is_available;
    setItems((prev) => prev && prev.map((i) => (i.id === item.id ? { ...i, is_available: next } : i)));
    const { error } = await supabase.from('menu_items').update({ is_available: next }).eq('id', item.id);
    if (error) {
      setError(error.message);
      refresh();
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    const { error } = await supabase.from('menu_items').delete().eq('id', toDelete.id);
    if (error) {
      setError(error.message);
    } else {
      await deleteProductImage(toDelete.image_url);
      refresh();
    }
    setBusy(false);
    setToDelete(null);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={dealsOnly ? 'Deals' : 'Products'}
        text={dealsOnly ? 'Create deals, update prices and add photos.' : 'Manage your menu items here.'}
      >
        <Button onClick={() => setForm({ product: null, nonce: Date.now() })}>
          <Plus className="h-4 w-4" /> {dealsOnly ? 'Add deal' : 'Add product'}
        </Button>
      </PageHeader>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…"
            aria-label="Search products" className={`${inputClass} pl-9`} />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by category" className={`${inputClass} sm:max-w-56`}>
          <option value="all">All categories</option>
          {categoryNames.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-2.5">
        {!items && !error ? (
          Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface-2" />)
        ) : visible.length === 0 ? (
          <p className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">No products found.</p>
        ) : (
          visible.map((item) => {
            const prices = Object.entries(item.prices);
            return (
              <div key={item.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-3 sm:flex-nowrap">
                <FoodImage item={item} className="h-16 w-16 shrink-0 rounded-xl text-2xl" />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="truncate font-bold">{item.name}</p>
                  <p className="text-xs text-muted">{item.category}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {prices.length ? prices.map(([s, p]) => `${s}: ${formatPrice(p)}`).join(' • ') : 'No price'}
                  </p>
                </div>

                <button
                  role="switch"
                  aria-checked={!!item.is_available}
                  aria-label={`${item.name} available`}
                  onClick={() => toggleAvailability(item)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-bold transition',
                    item.is_available ? 'bg-emerald-100 text-emerald-800' : 'bg-surface-2 text-muted',
                  )}
                >
                  {item.is_available ? 'Available' : 'Hidden'}
                </button>

                <div className="flex gap-1">
                  <Button variant="secondary" size="sm" aria-label={`Edit ${item.name}`} onClick={() => setForm({ product: item, nonce: Date.now() })}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="secondary" size="sm" aria-label={`Delete ${item.name}`} className="text-red-600" onClick={() => setToDelete(item)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {form && (
        <ProductForm
          key={form.nonce}
          product={form.product}
          categories={categoryNames}
          onClose={() => setForm(null)}
          onSaved={() => { setForm(null); refresh(); }}
        />
      )}

      {toDelete && (
        <Modal title="Delete product?" onClose={() => !busy && setToDelete(null)}>
          <p className="text-sm text-muted">
            <strong>{toDelete.name}</strong> will be deleted permanently. Past orders are not affected. To remove it
            only temporarily, set it to &quot;Hidden&quot; instead.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setToDelete(null)} disabled={busy}>Cancel</Button>
            <Button variant="primary" onClick={confirmDelete} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
