// Only for looking at the screens in a browser while working on them.

import type { Storage } from '@wallet/session';

export const storage: Storage = {
  get: (key) => localStorage.getItem(key),
  set: (key, value) => localStorage.setItem(key, value),
  remove: (key) => localStorage.removeItem(key),
  clear: () => localStorage.clear(),
};
