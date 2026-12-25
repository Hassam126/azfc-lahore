'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { deleteProductImage, uploadProductImage, validateImage } from '@/lib/storage';
import type { MenuItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Field, inputClass } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { FoodImage } from '@/components/shop/food-image';

type Row = { size: string; price: string };

type Props = {
  product: MenuItem | null; // null = new product
  categories: string[];
  onClose: () => void;
  onSaved: () => void;
};

export function ProductForm({ product, categories, onClose, onSaved }: Props) {
  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState(product?.category ?? categories[0] ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [isAvailable, setIsAvailable] = useState(product?.is_available ?? true);
  const [isPopular, setIsPopular] = useState(product?.is_popular ?? false);
  const [rows, setRows] = useState<Row[]>(() => {
    const entries = Object.entries(product?.prices ?? {});
    return entries.length ? entries.map(([size, price]) => ({ size, price: String(price) })) : [{ size: 'Regular', price: '' }];
  });
  const [file, setFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const currentImage = removeImage ? null : product?.image_url ?? null;

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const problem = validateImage(f);
    if (problem) {
      setError(problem);
      e.target.value = '';
      return;
    }
    setError(null);
    setFile(f);
    setRemoveImage(false);
  }

  function updateRow(i: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Enter the product name.');
    if (!category) return setError('Choose a category.');

    const prices: Record<string, number> = {};
    for (const row of rows) {
      const size = row.size.trim();
      const price = Number(row.price);
      if (!size) return setError('Add a size or label with every price (e.g. Regular, Large).');
      if (!Number.isInteger(price) || price <= 0) return setError(`The price for "${size}" must be a whole number greater than 0.`);
      if (prices[size] !== undefined) return setError(`The size "${size}" is listed twice.`);
      prices[size] = price;
    }

    setSaving(true);
    try {
      let imageUrl: string | null = currentImage;
      if (file) imageUrl = await uploadProductImage(file);

      const payload = {
        name: name.trim(),
        category,
        description: description.trim() || null,
        prices,
        is_available: isAvailable,
        is_popular: isPopular,
        image_url: imageUrl,
      };

      const { error: dbError } = product
        ? await supabase.from('menu_items').update(payload).eq('id', product.id)
        : await supabase.from('menu_items').insert([payload]);

      if (dbError) {
        if (file && imageUrl) await deleteProductImage(imageUrl); // clean up the image we just uploaded
        throw new Error(dbError.message);
      }

      // Delete the old image only when it was replaced or removed.
      if (product?.image_url && (file || removeImage)) await deleteProductImage(product.image_url);

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
      setSaving(false);
    }
  }

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <p className="mb-1.5 text-sm font-semibold">Image</p>
          <div className="flex items-center gap-4">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-background">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <FoodImage
                  item={{ name: name || 'Preview', category, image_url: currentImage }}
                  className="h-full w-full text-3xl"
                />
              )}
            </div>
            <div className="space-y-2">
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} className="hidden" />
              <Button variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>
                <ImagePlus className="h-4 w-4" /> {file || currentImage ? 'Change image' : 'Upload image'}
              </Button>
              {(file || currentImage) && (
                <button
                  type="button"
                  onClick={() => { setFile(null); setRemoveImage(true); if (fileInput.current) fileInput.current.value = ''; }}
                  className="flex items-center gap-1 text-xs text-red-600 hover:underline"
                >
                  <X className="h-3.5 w-3.5" /> Remove image
                </button>
              )}
              <p className="text-xs text-muted">JPG, PNG or WebP, max 5 MB.</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="p-name">
            <input id="p-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="Chicken Tikka Pizza" />
          </Field>
          <Field label="Category" htmlFor="p-cat">
            <select id="p-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              {category && !categories.includes(category) && <option value={category}>{category}</option>}
            </select>
          </Field>
        </div>

        <Field label="Description" htmlFor="p-desc">
          <textarea id="p-desc" rows={3} value={description ?? ''} onChange={(e) => setDescription(e.target.value)} className={inputClass} placeholder="Ingredients, serving size…" />
        </Field>

        <div>
          <p className="mb-1.5 text-sm font-semibold">Prices (Rs.)</p>
          <div className="space-y-2">
            {rows.map((row, i) => (
              <div key={i} className="flex items-center gap-2">
                <input aria-label="Size" value={row.size} onChange={(e) => updateRow(i, { size: e.target.value })} className={inputClass} placeholder='Size, e.g. Medium 10"' />
                <input aria-label="Price" inputMode="numeric" value={row.price} onChange={(e) => updateRow(i, { price: e.target.value.replace(/\D/g, '') })} className={`${inputClass} max-w-32`} placeholder="Price" />
                <button
                  type="button"
                  onClick={() => setRows((prev) => prev.filter((_, idx) => idx !== i))}
                  disabled={rows.length === 1}
                  aria-label="Remove price"
                  className="rounded-lg p-2 text-red-600 hover:bg-surface-2 disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => setRows((prev) => [...prev, { size: '', price: '' }])}>
            <Plus className="h-4 w-4" /> Add size
          </Button>
          <p className="mt-1 text-xs text-muted">If there is only one price, enter &quot;Regular&quot; as the size.</p>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} className="h-4 w-4 accent-red-700" />
            Available (shown on the website)
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={isPopular} onChange={(e) => setIsPopular(e.target.checked)} className="h-4 w-4 accent-red-700" />
            Popular (shown on the homepage)
          </label>
        </div>

        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : product ? 'Save changes' : 'Add product'}</Button>
        </div>
      </form>
    </Modal>
  );
}
