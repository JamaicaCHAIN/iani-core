// Websites saved from the in-app browser. Kept on this phone only. There is no
// history: only what somebody chose to save.

import { useSyncExternalStore } from 'react';
import { hostOf } from '@wallet/places';
import { storage } from '@/device/storage';

const KEY = 'jamwallet.sites';
let current: string[] | null = null;
const watchers = new Set<() => void>();

function read(): string[] {
  if (!current) {
    try {
      const saved: unknown = JSON.parse(storage.get(KEY) ?? '[]');
      current = Array.isArray(saved) ? saved.map(String).filter(hostOf) : [];
    } catch {
      current = [];
    }
  }
  return current;
}

function put(next: string[]) {
  current = next;
  watchers.forEach((w) => w());
}

export function toggleSite(site: string) {
  put(read().includes(site) ? read().filter((s) => s !== site) : [site, ...read()]);
  storage.set(KEY, JSON.stringify(current));
}

/** After the wallet is removed, the next one starts clean. */
export const forgetSites = () => put([]);

const watch = (w: () => void) => {
  watchers.add(w);
  return () => void watchers.delete(w);
};
export const useSites = () => useSyncExternalStore(watch, read, read);
