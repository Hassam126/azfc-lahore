'use client';

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { CartItem, MenuItem } from '@/lib/types';

const STORAGE_KEY = 'azfc-cart-v1';
const DEFAULT_BRANCH = 1;

type Persisted = { cart: CartItem[]; branch: number };

/* ---- localStorage-backed store (server par hamesha khali cart, browser mein saved cart) ---- */
const EMPTY: Persisted = { cart: [], branch: DEFAULT_BRANCH };
let state: Persisted = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Persisted>;
      return {
        cart: Array.isArray(saved.cart) ? saved.cart : [],
        branch: typeof saved.branch === 'number' ? saved.branch : DEFAULT_BRANCH,
      };
    }
  } catch {
    /* storage na chale to cart sirf memory mein rahega */
  }
  return EMPTY;
}

function getSnapshot(): Persisted {
  if (!loaded) {
    loaded = true;
    state = readStorage();
  }
  return state;
}

function getServerSnapshot(): Persisted {
  return EMPTY;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = readStorage();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function update(updater: (prev: Persisted) => Persisted) {
  state = updater(getSnapshot());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

/* ---- Context ---- */
type CartContextValue = {
  cart: CartItem[];
  totalAmount: number;
  totalCount: number;
  selectedBranch: number;
  setSelectedBranch: (id: number) => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: MenuItem, size: string) => void;
  updateQty: (key: string, delta: number) => void;
  removeItems: (keys: string[]) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function addToCart(item: MenuItem, size: string) {
  const price = item.prices[size];
  if (typeof price !== 'number') return;
  const key = `${item.id}-${size}`;
  update((s) => {
    const existing = s.cart.find((c) => c.key === key);
    const cart = existing
      ? s.cart.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c))
      : [...s.cart, { key, name: item.name, size, price, qty: 1 }];
    return { ...s, cart };
  });
}

function updateQty(key: string, delta: number) {
  update((s) => ({
    ...s,
    cart: s.cart.map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0),
  }));
}

function removeItems(keys: string[]) {
  update((s) => ({ ...s, cart: s.cart.filter((c) => !keys.includes(c.key)) }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { cart, branch } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [isOpen, setIsOpen] = useState(false);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      totalAmount: cart.reduce((sum, c) => sum + c.price * c.qty, 0),
      totalCount: cart.reduce((sum, c) => sum + c.qty, 0),
      selectedBranch: branch,
      setSelectedBranch: (id) => update((s) => ({ ...s, branch: id })),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addToCart,
      updateQty,
      removeItems,
      clearCart: () => update((s) => ({ ...s, cart: [] })),
    }),
    [cart, branch, isOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
