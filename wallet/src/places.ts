// Where a seller can be found. A listing carries its place at the end of its
// own text, so every wallet finds it on the chain it already reads. A shop
// card adds a name. The seller signs it and hands it over as a code or a link.

import { base64urlnopad } from '@scure/base';
import { join, Reader, utf8 } from './chain/codec.ts';
import { verify, type Account } from './keys.ts';

/** Degrees, to four decimals: about 11 metres. */
export interface Spot {
  lat: number;
  lon: number;
}

const DECIMALS = 4;

export function spotAt(lat: number, lon: number): Spot | null {
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return null;
  return { lat: Number(lat.toFixed(DECIMALS)), lon: Number(lon.toFixed(DECIMALS)) };
}

export const spotText = ({ lat, lon }: Spot) =>
  `${lat.toFixed(DECIMALS)},${lon.toFixed(DECIMALS)}`;

export function readSpot(text: string): Spot | null {
  const found = /^(-?\d{1,2}\.\d{1,6}),(-?\d{1,3}\.\d{1,6})$/.exec(text);
  return found && spotAt(Number(found[1]), Number(found[2]));
}

/** Metres between two spots, over the ground. */
export function distance(a: Spot, b: Spot): number {
  const rad = Math.PI / 180;
  const across = Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  const up = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2;
  const h = up + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * across;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function howFar(metres: number): string {
  if (metres < 950) return `${Math.max(Math.round(metres / 10) * 10, 10)} m`;
  const km = metres / 1000;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

/**
 * The host of a web address this wallet will open, or null. Only https. A name
 * before an @ is refused, because it can pose as the site.
 */
export function hostOf(site: string): string | null {
  const found = /^https:\/\/((?:[a-z0-9-]+\.)+[a-z0-9-]+)(?::\d{1,5})?(?:[/?#][\x21-\x7e]*)?$/i.exec(site);
  return found ? found[1]!.toLowerCase() : null;
}

/** What somebody typed, as an address to open. */
export function siteFrom(typed: string): string | null {
  const text = typed.trim();
  const site = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`;
  return hostOf(site) ? site : null;
}

export interface Words {
  /** What one unit gets the buyer. */
  redeemsFor: string;
  /** Where to collect it. */
  spot: Spot | null;
  /** The seller's website or app. */
  site: string | null;
}

/** Splits a listing's text. Anything not written exactly so stays in the words. */
export function readPromise(text: string): Words {
  let redeemsFor = text;
  let site: string | null = null;
  let spot: Spot | null = null;
  const last = () => /^(.*\S) (\S+)$/.exec(redeemsFor);
  let end = last();
  if (end && hostOf(end[2]!)) [, redeemsFor, site] = end as unknown as [string, string, string];
  end = last();
  if (end?.[2]!.startsWith('geo:')) {
    spot = readSpot(end[2]!.slice(4));
    if (spot) redeemsFor = end[1]!;
  }
  return { redeemsFor, spot, site };
}

export const writePromise = ({ redeemsFor, spot, site }: Words) =>
  [redeemsFor, spot && `geo:${spotText(spot)}`, site].filter(Boolean).join(' ');

/** The kinds of place a card can name. Add only at the end. */
export const KINDS = ['Food', 'Shop', 'Service', 'Art and craft', 'Game', 'Other'] as const;
export type KindOfPlace = (typeof KINDS)[number];

export interface Shop {
  name: string;
  kind: KindOfPlace;
  spot: Spot;
  site: string | null;
}

export interface Card extends Shop {
  seller: Uint8Array;
  /** Unix seconds. A newer card replaces an older one from the same seller. */
  time: number;
  signature: Uint8Array;
}

export const MAX_NAME = 40;
export const MAX_SITE = 100;

// No transaction starts with these bytes, so this signature can never be one.
const HEAD = utf8('IANI shop card\n');

const line = (shop: Shop, time: number) =>
  [time, KINDS.indexOf(shop.kind), spotText(shop.spot), shop.site ?? '', shop.name].join('\n');

export function signCard(account: Account, shop: Shop, time: number): Card {
  const signature = account.sign(join(HEAD, utf8(line(shop, time))));
  return { ...shop, seller: account.id, time, signature };
}

export const writeCard = (card: Card) =>
  base64urlnopad.encode(join(card.seller, card.signature, utf8(line(card, card.time))));

/** Null unless the seller it names signed exactly this. */
export function readCard(code: string): Card | null {
  try {
    if (code.length > 600) return null;
    const data = base64urlnopad.decode(code);
    const r = new Reader(data);
    const seller = r.id();
    const signature = r.take(64);
    const body = data.slice(96);
    if (!verify(signature, join(HEAD, body), seller)) return null;
    const parts = new TextDecoder('utf-8', { fatal: true }).decode(body).split('\n');
    const [time = '', kind = '', where = '', site = '', name = ''] = parts;
    const spot = readSpot(where);
    const known = KINDS[Number(kind)];
    if (parts.length !== 5 || !/^\d{1,12}$/.test(time) || !spot || !known) return null;
    if (!name.trim() || [...name].length > MAX_NAME || /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(name)) return null;
    if (site && !hostOf(site)) return null;
    return { name, kind: known, spot, site: site || null, seller, time: Number(time), signature };
  } catch {
    return null;
  }
}
