// How much of the top of the screen an alert card takes. Pages move down by that
// much, so the card never covers something a person is about to tap.

import { useSyncExternalStore } from 'react';

let room = 0;
const watchers = new Set<() => void>();
const watch = (watcher: () => void) => {
  watchers.add(watcher);
  return () => void watchers.delete(watcher);
};

export function makeRoom(height: number) {
  if (height === room) return;
  room = height;
  watchers.forEach((watcher) => watcher());
}

export const useRoom = () => useSyncExternalStore(watch, () => room, () => room);
