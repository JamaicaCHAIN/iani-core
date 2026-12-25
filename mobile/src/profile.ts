// A name and picture for this phone only. Nothing here goes on the chain.

import { useSyncExternalStore } from 'react';
import { storage } from '@/device/storage';
import { savePicture } from '@/nft';

export interface Profile {
  name: string;
  /** Listing number of a held token used as the picture. */
  token: string | null;
}

const KEY = 'jamwallet.profile';
const EMPTY: Profile = { name: '', token: null };
let current: Profile | null = null;
const watchers = new Set<() => void>();

function read(): Profile {
  if (!current) {
    try {
      current = { ...EMPTY, ...JSON.parse(storage.get(KEY) ?? '{}') } as Profile;
    } catch {
      current = EMPTY;
    }
  }
  return current;
}

export function saveProfile(profile: Profile) {
  current = profile;
  storage.set(KEY, JSON.stringify(profile));
  watchers.forEach((w) => w());
}

/** After the wallet is removed, the next one starts without the old name. */
export function forgetProfile() {
  savePicture(null);
  current = EMPTY;
  watchers.forEach((w) => w());
}

const watch = (w: () => void) => {
  watchers.add(w);
  return () => void watchers.delete(w);
};
export const useProfile = () => useSyncExternalStore(watch, read, read);
