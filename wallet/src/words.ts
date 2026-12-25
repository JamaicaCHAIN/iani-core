// How things on the chain are named and described, on every kind of screen.

import { CONFIRMATIONS, type Entry } from './activity.ts';
import { ONE_SCAN, REDEEM_FEE } from './chain/calls.ts';
import { lockedPerUnit, type Listing, type Network, type Snapshot } from './chain/node.ts';
import { toAddress } from './keys.ts';

export const short = (address: string) => `${address.slice(0, 6)}…${address.slice(-6)}`;
export const who = (id: Uint8Array) => short(toAddress(id));
export const same = (a: Uint8Array, b: Uint8Array) => a.every((x, i) => x === b[i]);
export const find = (snapshot: Snapshot, id: bigint) => snapshot.listings.find((l) => l.id === id);
export const plural = (units: bigint, symbol: string) => `${units} ${symbol}`;

/** Networks this wallet can name. Coins on all of them are worth nothing. */
const NAMES: Record<string, string> = {
  '0xa02dfa2e9572348bb29af3f31834b902af78ebb121ab43b3204c09b9b7510f07': 'IANI Lab (test)',
};

export function networkName(network: Network): string {
  return NAMES[network.genesis] ?? `Unlisted network ${network.genesis.slice(0, 10)}…`;
}

/** Blocks as rough time, because nobody plans lunch in blocks. */
export function span(blocks: number, spacing: number): string {
  const minutes = (blocks * spacing) / 60;
  if (minutes < 1) return 'under a minute';
  const [n, unit] =
    minutes < 90
      ? [minutes, 'minute']
      : minutes < 60 * 36
        ? [minutes / 60, 'hour']
        : [minutes / 60 / 24, 'day'];
  const whole = Math.round(n);
  return `about ${whole} ${unit}${whole === 1 ? '' : 's'}`;
}

/** How long ago something happened, in Unix seconds. */
export function ago(at: number, now: number): string {
  const minutes = Math.max(now - at, 0) / 60;
  if (minutes < 1) return 'just now';
  const [n, unit] =
    minutes < 60
      ? [minutes, 'minute']
      : minutes < 60 * 24
        ? [minutes / 60, 'hour']
        : [minutes / 60 / 24, 'day'];
  const whole = Math.floor(n);
  return `${whole} ${unit}${whole === 1 ? '' : 's'} ago`;
}

export function expiry(listing: Listing, height: number, spacing: number): string {
  const left = listing.expiresAt - height;
  return left < 0 ? 'Expired' : `${span(left + 1, spacing)} left`;
}

const STATES: Record<Entry['state'], string> = {
  pending: 'Waiting for a miner',
  included: 'In a block',
  confirmed: 'Confirmed',
  expired: 'Never included, nothing was spent',
};

export function status(entry: Entry, height: number): string {
  if (entry.error) return `Refused: ${entry.error}`;
  if (entry.state === 'included' && entry.block) {
    return `In a block, ${Math.max(height - entry.block.height + 1, 1)} of ${CONFIRMATIONS} confirmations`;
  }
  return STATES[entry.state];
}

/** Why a signed order is no good, for the seller who scanned it. */
export const JUDGED = {
  unknown: 'There is no such listing on this network.',
  other: 'This order is for another seller.',
  over: 'This code has run out. Ask the customer for a new one.',
  wrong: 'This code was not made by whoever holds the token.',
};

/** Whether one scan is possible: the chain knows how, and the fee is covered. */
export const oneScan = (listing: Listing, units: bigint, network: Network) =>
  network.spec >= ONE_SCAN && lockedPerUnit(listing) * units >= REDEEM_FEE;

/** Everything this seller has ever sold, handed over and refunded. */
export function record(snapshot: Snapshot, seller: Uint8Array) {
  const theirs = snapshot.listings.filter((l) => same(l.seller, seller));
  const sum = (pick: (l: Listing) => bigint) => theirs.reduce((n, l) => n + pick(l), 0n);
  return {
    sold: sum((l) => l.sold),
    redeemed: sum((l) => l.redeemed),
    refunded: sum((l) => l.refunded),
  };
}
