// The places on the map. They come from two sources: listings on the chain that
// say where to collect, and shop cards this phone has scanned or made. Nothing
// about where you are or which places you look at leaves the phone.

import { useSyncExternalStore } from 'react';
import { router } from 'expo-router';
import type { Listing } from '@wallet/chain/node';
import { toAddress } from '@wallet/keys';
import { readCard, spotText, writeCard, type Card, type Spot } from '@wallet/places';
import { same } from '@wallet/words';
import { storage } from '@/device/storage';
import type { IconName } from '@/ui/parts';
import type { Live } from '@/wallet';

/** A value saved on this phone that screens can watch. */
function kept<T>(key: string, load: (saved: unknown) => T, dump: (value: T) => unknown) {
  let current: T | null = null;
  const watchers = new Set<() => void>();
  const get = (): T => {
    if (current === null) {
      try {
        current = load(JSON.parse(storage.get(key) ?? '[]'));
      } catch {
        current = load([]);
      }
    }
    return current;
  };
  const put = (value: T) => {
    current = value;
    watchers.forEach((w) => w());
  };
  const watch = (w: () => void) => {
    watchers.add(w);
    return () => void watchers.delete(w);
  };
  return {
    get,
    set: (value: T) => {
      put(value);
      storage.set(key, JSON.stringify(dump(value)));
    },
    /** Only for after storage has been cleared. */
    forget: () => put(load([])),
    use: () => useSyncExternalStore(watch, get, get),
  };
}

const texts = (saved: unknown) => (Array.isArray(saved) ? saved.map(String) : []);
const cards = kept<Card[]>(
  'jamwallet.shops',
  (saved) => texts(saved).flatMap((code) => readCard(code) ?? []),
  (list) => list.map(writeCard),
);
const hidden = kept<string[]>('jamwallet.hidden', texts, (list) => list);
const near = kept<boolean>('jamwallet.near', (saved) => saved === true, (on) => on);

export const useCards = cards.use;
export const useHidden = hidden.use;
export const useNear = near.use;
export const setNear = near.set;

/** False if this phone already has a newer card from the same seller. */
export function saveCard(card: Card): boolean {
  const old = cards.get().find((c) => same(c.seller, card.seller));
  if (old && old.time > card.time) return false;
  cards.set([...cards.get().filter((c) => c !== old), card]);
  return true;
}
export const dropCard = (seller: Uint8Array) =>
  cards.set(cards.get().filter((c) => !same(c.seller, seller)));
export const hide = (address: string) => hidden.set([...hidden.get(), address]);
export const showAll = () => hidden.set([]);

/** After the wallet is removed, the next one starts clean. */
export function forgetPlaces() {
  cards.forget();
  hidden.forget();
  near.forget();
  look = null;
  draft = null;
}

export interface Place {
  key: string;
  seller: Uint8Array;
  address: string;
  spot: Spot;
  /** Null until this phone has the seller's card. */
  card: Card | null;
  site: string | null;
  /** What can be bought here now. */
  selling: Listing[];
  /** The person holding the phone has something to pick up here. */
  waiting: boolean;
}

export function placesFor(live: Live, known: Card[], hiding: string[]): Place[] {
  const { snapshot } = live;
  const found = new Map<string, Place>();
  const at = (seller: Uint8Array, spot: Spot) => {
    const address = toAddress(seller);
    const key = `${address}@${spotText(spot)}`;
    let place = found.get(key);
    if (!place) {
      const card = known.find((c) => same(c.seller, seller)) ?? null;
      place = { key, seller, address, spot, card, site: card?.site ?? null, selling: [], waiting: false };
      found.set(key, place);
    }
    return place;
  };
  for (const card of known) at(card.seller, card.spot);
  for (const listing of snapshot.listings) {
    const open = listing.expiresAt >= snapshot.height;
    const held = snapshot.held.has(listing.id);
    if (!listing.spot || !open || (!held && listing.sold >= listing.maxUnits)) continue;
    const place = at(listing.seller, listing.spot);
    if (listing.sold < listing.maxUnits) place.selling.push(listing);
    place.site ??= listing.site;
    if (held) place.waiting = true;
  }
  return [...found.values()].filter((place) => !hiding.includes(place.address));
}

export const nameOf = (place: Place) =>
  place.card?.name ?? (place.selling[0] ? place.selling[0].symbol : 'Seller');

const ICONS: Record<Card['kind'], IconName> = {
  Food: 'restaurant',
  Shop: 'storefront',
  Service: 'cut',
  'Art and craft': 'color-palette',
  Game: 'game-controller',
  Other: 'leaf',
};
export const iconOf = (place: Place): IconName => (place.card ? ICONS[place.card.kind] : 'pricetag');

let look: Spot | null = null;

/** Opens the map with this spot in the middle. */
export function showOnMap(spot: Spot) {
  look = spot;
  if (router.canDismiss()) router.dismissAll();
  router.navigate('/explore');
}
export function takeLook(): Spot | null {
  const spot = look;
  look = null;
  return spot;
}

let draft: Spot | null = null;
const drafting = new Set<() => void>();

/** The spot being chosen on the map for a form. */
export function setDraft(spot: Spot | null) {
  draft = spot;
  drafting.forEach((w) => w());
}
export const useDraft = () =>
  useSyncExternalStore(
    (w) => {
      drafting.add(w);
      return () => void drafting.delete(w);
    },
    () => draft,
    () => draft,
  );
