// Listings marked with a heart. Kept on this phone only.

import { useSyncExternalStore } from 'react';
import { storage } from '@/device/storage';

const KEY = 'jamwallet.favourites';
let current: string[] | null = null;
const watchers = new Set<() => void>();

function read(): string[] {
  if (!current) {
    try {
      const saved: unknown = JSON.parse(storage.get(KEY) ?? '[]');
      current = Array.isArray(saved) ? saved.map(String) : [];
    } catch {
      current = [];
    }
  }
  return current;
}

function save(next: string[]) {
  current = next;
  watchers.forEach((w) => w());
}

export function toggleFavourite(id: bigint) {
  const key = `${id}`;
  save(read().includes(key) ? read().filter((k) => k !== key) : [...read(), key]);
  storage.set(KEY, JSON.stringify(current));
}

/** After the wallet is removed, the next one starts clean. */
export const forgetFavourites = () => save([]);

const watch = (w: () => void) => {
  watchers.add(w);
  return () => void watchers.delete(w);
};
export const useFavourites = () => useSyncExternalStore(watch, read, read);
