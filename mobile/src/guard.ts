// When the wallet locks itself. A phone left alone locks after five minutes.
// While someone is selling or showing an order code it stays on the screen, but
// then nothing can be signed until the person proves who they are again.

import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useSyncExternalStore } from 'react';
import { get, signOut } from '@wallet/session';

export const LOCK_AFTER = 5 * 60_000;
/** Long enough to read how an order ended. */
const GRACE = 60_000;
const AWAKE = 'lignum';

interface State {
  /** The Counter is open for orders. */
  selling: boolean;
  /** Left alone while staying open, so signing needs proof first. */
  resting: boolean;
}

let state: State = { selling: false, resting: false };
let showing = 0;
let touched = Date.now();
let left: number | null = null;
let ended = 0;
/** The person has just come to the app, so asking who they are makes sense. */
let arriving = true;
const watchers = new Set<() => void>();

function set(change: Partial<State>) {
  state = { ...state, ...change };
  watchers.forEach((watcher) => watcher());
}
const watch = (watcher: () => void) => {
  watchers.add(watcher);
  return () => void watchers.delete(watcher);
};

const staying = () => state.selling || showing > 0;
function keepAwake() {
  if (!staying()) ended = Date.now();
  void (staying() ? activateKeepAwakeAsync(AWAKE) : deactivateKeepAwake(AWAKE)).catch(
    () => undefined,
  );
}

export const useGuard = () => useSyncExternalStore(watch, () => state, () => state);

export const touch = () => void (touched = Date.now());

export const isArriving = () => arriving;

/** The person has just proved who they are. */
export function proved() {
  touch();
  arriving = false;
  if (state.resting) set({ resting: false });
}

export function sell(selling: boolean) {
  set({ selling });
  keepAwake();
}

/** Keeps the screen on and the wallet open while a code is showing. */
export function useStayOpen(on: boolean) {
  useEffect(() => {
    if (!on) return;
    showing++;
    keepAwake();
    return () => {
      showing--;
      keepAwake();
    };
  }, [on]);
}

function lock() {
  sell(false);
  set({ resting: false });
  signOut();
}

/** Runs every few seconds while the app is on the screen. */
export function check(now = Date.now()) {
  if (!get().account) {
    if (state.selling || state.resting) {
      sell(false);
      set({ resting: false });
    }
    return;
  }
  if (state.resting && !staying() && now - ended > GRACE) return lock();
  if (now - touched <= LOCK_AFTER) return;
  if (state.resting) return;
  if (!staying()) lock();
  else set({ resting: true });
}

/** Staying open never covers a phone that has gone to another app or to sleep. */
export function moved(away: boolean, now = Date.now()) {
  if (away) {
    left ??= now;
    return;
  }
  const gone = left === null ? 0 : now - left;
  left = null;
  if (gone > LOCK_AFTER && get().account) {
    arriving = true;
    lock();
  }
}
