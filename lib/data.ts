'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Branch, Category, MenuItem, ShopSettings } from '@/lib/types';

type ShopData = {
  menu: MenuItem[];
  categories: Category[];
  branches: Branch[];
  settings: ShopSettings;
};

export const DEFAULT_SETTINGS: ShopSettings = {
  restaurant_name: 'AZFC Pizza & Fast Food',
  tagline: 'Lahore’s Favorite Crust & Burgers',
  contact_phone: '+92 321 4640088',
  min_order: 500,
  delivery_time: '35-45 mins',
  is_accepting_orders: true,
};

function parseSettings(rows: { key: string; value: unknown }[] | null): ShopSettings {
  const map = Object.fromEntries((rows ?? []).map((r) => [r.key, r.value]));
  const str = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() ? v : fallback);
  const min = Number(map.min_order);
  return {
    restaurant_name: str(map.restaurant_name, DEFAULT_SETTINGS.restaurant_name),
    tagline: str(map.tagline, DEFAULT_SETTINGS.tagline),
    contact_phone: str(map.contact_phone, DEFAULT_SETTINGS.contact_phone),
    min_order: Number.isFinite(min) && min >= 0 && map.min_order !== undefined ? min : DEFAULT_SETTINGS.min_order,
    delivery_time: str(map.delivery_time, DEFAULT_SETTINGS.delivery_time),
    is_accepting_orders: map.is_accepting_orders === undefined ? true : String(map.is_accepting_orders) !== 'false',
  };
}

async function fetchShopData(): Promise<ShopData> {
  const [branchRes, menuRes, catRes, settingsRes] = await Promise.all([
    supabase.from('branches').select('*').order('id'),
    supabase.from('menu_items').select('*').eq('is_available', true).order('id'),
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('settings').select('key, value'),
  ]);

  if (branchRes.error) console.error('Branch error:', branchRes.error.message);
  if (menuRes.error) throw new Error(menuRes.error.message);

  const menu = ((menuRes.data ?? []) as MenuItem[])
    .map((item) => ({ ...item, prices: item.prices ?? {} }))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id);

  // categories table na ho (migration 001 abhi na chali ho) to menu se nikaal lo.
  let categories = (catRes.data ?? []) as Category[];
  if (catRes.error || categories.length === 0) {
    const names = [...new Set(menu.map((m) => m.category))];
    categories = names.map((name, i) => ({
      id: i + 1,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      sort_order: i,
      is_active: true,
    }));
  }

  return {
    menu,
    categories,
    branches: (branchRes.data ?? []) as Branch[],
    settings: parseSettings(settingsRes.error ? null : settingsRes.data),
  };
}

let cache: Promise<ShopData> | null = null;

function loadShopData(): Promise<ShopData> {
  if (!cache) {
    cache = fetchShopData().catch((err) => {
      cache = null; // agli dafa dobara koshish ho sake
      throw err;
    });
  }
  return cache;
}

/** Customer website ka saara dynamic data (menu, categories, branches, settings) Supabase se. */
export function useShopData() {
  const [state, setState] = useState<{ data: ShopData | null; loading: boolean; error: string | null }>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;
    loadShopData()
      .then((data) => active && setState({ data, loading: false, error: null }))
      .catch((err: Error) => {
        console.error('Menu error:', err.message);
        if (active) setState({ data: null, loading: false, error: err.message });
      });
    return () => {
      active = false;
    };
  }, []);

  const menu = state.data?.menu;
  const categories = state.data?.categories;

  // Sirf wo categories dikhayein jin mein kam az kam ek available item ho.
  const visibleCategories = useMemo(
    () => (categories ?? []).filter((c) => (menu ?? []).some((m) => m.category === c.name)),
    [categories, menu],
  );

  return {
    menu: menu ?? [],
    categories: visibleCategories,
    branches: state.data?.branches ?? [],
    settings: state.data?.settings ?? DEFAULT_SETTINGS,
    loading: state.loading,
    error: state.error,
  };
}
