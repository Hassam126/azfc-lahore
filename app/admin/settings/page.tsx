'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { DEFAULT_SETTINGS } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Field, inputClass } from '@/components/ui/field';
import { ErrorBox, PageHeader } from '@/components/admin/page-header';

const fields = [
  { key: 'restaurant_name', label: 'Restaurant name' },
  { key: 'tagline', label: 'Tagline' },
  { key: 'delivery_time', label: 'Delivery time' },
  { key: 'min_order', label: 'Minimum order (Rs.)' },
] as const;

export default function AdminSettingsPage() {
  const [form, setForm] = useState<Record<string, string> | null>(null);
  const [open, setOpen] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase.from('settings').select('key, value').then(({ data, error }) => {
      if (!active) return;
      if (error) return setError(error.message);
      const map = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
      setForm(Object.fromEntries(fields.map((f) => [f.key, String(map[f.key] ?? DEFAULT_SETTINGS[f.key])])));
      setOpen(String(map.is_accepting_orders) !== 'false');
    });
    return () => {
      active = false;
    };
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setSaved(false);
    setError(null);
    const rows = [
      ...fields.map((f) => ({ key: f.key as string, value: f.key === 'min_order' ? Number(form[f.key]) || 0 : form[f.key].trim() })),
      { key: 'is_accepting_orders', value: open },
    ];
    const { data, error } = await supabase.from('settings').upsert(rows, { onConflict: 'key' }).select('key');
    setSaving(false);
    if (error) setError(error.message);
    else if (!data?.length) setError('Could not save. Check the Row Level Security (RLS) policies on the settings table in Supabase.');
    else setSaved(true);
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Settings" text="Information shown on the website." />
      <ErrorBox message={error} />
      {form && (
        <form onSubmit={save} className="mt-6 space-y-4 rounded-3xl border border-line bg-surface p-6">
          {fields.map((f) => (
            <Field key={f.key} label={f.label} htmlFor={f.key}>
              <input
                id={f.key}
                required
                type={f.key === 'min_order' ? 'number' : 'text'}
                min={0}
                value={form[f.key]}
                onChange={(e) => { setSaved(false); setForm({ ...form, [f.key]: e.target.value }); }}
                className={inputClass}
              />
            </Field>
          ))}
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={open} onChange={(e) => { setSaved(false); setOpen(e.target.checked); }} className="h-4 w-4 accent-red-700" />
            Accepting online orders
          </label>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</Button>
          {saved && <p className="text-sm font-bold text-emerald-700">Saved. Refresh the website to see the changes.</p>}
        </form>
      )}
    </div>
  );
}
