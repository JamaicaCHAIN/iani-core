// Lets a tab draw something over the floating bar, which belongs to the layout.

import { useEffect, useSyncExternalStore, type ReactNode } from 'react';

let shown: ReactNode = null;
const watchers = new Set<() => void>();
function show(next: ReactNode) {
  shown = next;
  watchers.forEach((w) => w());
}
const watch = (w: () => void) => {
  watchers.add(w);
  return () => void watchers.delete(w);
};

export function Above({ children }: { children: ReactNode }) {
  useEffect(() => show(children));
  useEffect(() => () => show(null), []);
  return null;
}
export const AboveBar = () => useSyncExternalStore(watch, () => shown, () => shown);
