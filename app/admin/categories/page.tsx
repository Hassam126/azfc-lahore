'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Category } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { inputClass } from '@/components/ui/field';
import { ErrorBox, PageHeader } from '@/components/admin/page-header';

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const DENIED = 'Could not save. Check the Row Level Security (RLS) policies on the categories table in Supabase.';

export default function AdminCategoriesPage() {
  const [list, setList] = useState<Category[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let active = true;
    Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('menu_items').select('category'),
    ]).then(([cats, items]) => {
      if (!active) return;
      if (cats.error) return setError(cats.error.message);
      setList((cats.data ?? []) as Category[]);
      const map: Record<string, number> = {};
      for (const i of (items.data ?? []) as { category: string }[]) map[i.category] = (map[i.category] ?? 0) + 1;
      setCounts(map);
    });
    return () => {
      active = false;
    };
  }, [version]);

  function report(res: { error: { message: string } | null; data: unknown[] | null }) {
    if (res.error) setError(res.error.message);
    else if (!res.data?.length) setError(DENIED);
    else {
      setError(null);
      return true;
    }
    return false;
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    const sort_order = Math.max(0, ...(list ?? []).map((c) => c.sort_order)) + 1;
    if (report(await supabase.from('categories').insert([{ name: clean, slug: slugify(clean), sort_order, is_active: true }]).select('id'))) {
      setName('');
      refresh();
    }
  }

  async function patch(cat: Category, change: Partial<Category>) {
    if (report(await supabase.from('categories').update(change).eq('id', cat.id).select('id'))) {
      // Products store the category name as text, so rename them too.
      if (change.name) {
        const { error } = await supabase.from('menu_items').update({ category: change.name }).eq('category', cat.name);
        if (error) setError(error.message);
      }
    }
    refresh();
  }

  async function remove(cat: Category) {
    if (!confirm(`Delete "${cat.name}"?`)) return;
    report(await supabase.from('categories').delete().eq('id', cat.id).select('id'));
    refresh();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Categories" text="Sections of your menu. A lower number appears first. A category can only be deleted when it has no products." />

      <form onSubmit={add} className="mt-6 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} required placeholder="New category, e.g. Drinks" aria-label="New category" />
        <Button type="submit"><Plus className="h-4 w-4" /> Add</Button>
      </form>

      <ErrorBox message={error} />

      <div className="mt-4 space-y-2">
        {!list ? (
          !error && <p className="text-muted">Loading…</p>
        ) : (
          list.map((cat) => (
            <div key={`${cat.id}-${cat.name}-${cat.sort_order}`} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-3">
              <input
                defaultValue={cat.sort_order}
                inputMode="numeric"
                aria-label="Order"
                onBlur={(e) => Number(e.target.value) !== cat.sort_order && patch(cat, { sort_order: Number(e.target.value) || 0 })}
                className="w-14 rounded-lg border border-line px-2 py-2 text-center text-sm"
              />
              <input
                defaultValue={cat.name}
                aria-label="Name"
                onBlur={(e) => {
                  const next = e.target.value.trim();
                  if (next && next !== cat.name) patch(cat, { name: next, slug: slugify(next) });
                }}
                className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm font-bold"
              />
              <span className="text-xs text-muted">{counts[cat.name] ?? 0} items</span>
              <button
                onClick={() => patch(cat, { is_active: !cat.is_active })}
                className={`rounded-full px-3 py-1 text-xs font-bold ${cat.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-surface-2 text-muted'}`}
              >
                {cat.is_active ? 'Visible' : 'Hidden'}
              </button>
              <button
                onClick={() => remove(cat)}
                disabled={!!counts[cat.name]}
                title={counts[cat.name] ? 'Remove or move its products first' : 'Delete'}
                aria-label={`Delete ${cat.name}`}
                className="rounded-lg p-2 text-red-600 hover:bg-surface-2 disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
