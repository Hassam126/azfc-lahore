'use client';

import { useSyncExternalStore } from 'react';

export type SavedCustomer = { name: string; phone: string; address: string };

const KEY = 'azfc-customer-v1';
const EMPTY: SavedCustomer = { name: '', phone: '', address: '' };

let cachedRaw: string | null | undefined;
let cachedValue: SavedCustomer = EMPTY;
const listeners = new Set<() => void>();

const text = (v: unknown) => (typeof v === 'string' ? v : '');

function read(): SavedCustomer {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* storage blocked: behave as if nothing is saved */
  }
  // Same raw string -> return the same object (useSyncExternalStore needs a stable snapshot).
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    cachedValue =
      parsed && typeof parsed === 'object'
        ? { name: text(parsed.name), phone: text(parsed.phone), address: text(parsed.address) }
        : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && notify(); // another tab changed it
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Customer details saved from the last order (empty on the server and when nothing is saved). */
export function useSavedCustomer(): SavedCustomer {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function saveCustomer(customer: SavedCustomer) {
  try {
    localStorage.setItem(KEY, JSON.stringify(customer));
  } catch {
    /* ignore */
  }
  notify();
}

export function clearSavedCustomer() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  notify();
}
