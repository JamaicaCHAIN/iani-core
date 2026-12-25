// Follows this wallet's own transactions from sent to confirmed. A block can be
// replaced by a heavier chain, so nothing is final until it is buried.

import { LIFETIME } from './chain/calls.ts';
import type { Outcome } from './chain/events.ts';

/** Blocks on top before a transaction is shown as confirmed. */
export const CONFIRMATIONS = 6;

export interface Entry {
  hash: string;
  title: string;
  /** The transaction itself, kept until it settles. */
  extrinsic: string;
  /** First block that could hold it. */
  from: number;
  /** Last block that could hold it, when that isn't the usual lifetime. */
  until?: number;
  /** Blocks up to here have been searched. */
  searched: number;
  state: 'pending' | 'included' | 'confirmed' | 'expired';
  block?: { height: number; hash: string };
  /** Atomic units, as text so it can be stored. */
  fee?: string;
  error?: string | null;
  /** Unix seconds when it was sent. Missing on entries from older versions. */
  at?: number;
  /** What the approval said, kept as the receipt. */
  rows?: [label: string, value: string][];
  /** Atomic units leaving the account, not counting the fee, as text. */
  cost?: string;
  /** Goods it brings to this account. */
  brings?: { goods: string; units: string };
  /** Page that follows it. */
  page?: string;
}

export interface Blocks {
  hashAt(height: number): Promise<string | null>;
  find(extrinsic: string, blockHash: string): Promise<Outcome | null>;
}

export const settled = (entry: Entry) => entry.state === 'confirmed' || entry.state === 'expired';

/** Sent, but not in a block yet. */
export const waiting = (entry: Entry) => entry.state === 'pending' && !entry.error;

/** IANI already promised to transactions that no block holds yet. */
export const promised = (activity: Entry[]) =>
  activity.filter(waiting).reduce((sum, entry) => sum + BigInt(entry.cost ?? 0), 0n);

/** Returns the entry as it stands when the best block is `height`. */
export async function advance(entry: Entry, height: number, blocks: Blocks): Promise<Entry> {
  if (settled(entry)) return entry;
  let next = { ...entry };
  if (next.block) {
    if ((await blocks.hashAt(next.block.height)) === next.block.hash) {
      const depth = height - next.block.height + 1;
      if (depth >= CONFIRMATIONS) next.state = 'confirmed';
      return next;
    }
    // Its block was replaced, so look for it again from the start.
    const { block: _, fee: __, error: ___, ...rest } = next;
    next = { ...rest, state: 'pending', searched: next.from - 1 };
  }
  // Search the newest blocks again each time, in case they were replaced.
  const last = next.until ?? next.from + LIFETIME;
  const start = Math.max(next.from, Math.min(next.searched, height) - CONFIRMATIONS + 1);
  for (let at = start; at <= Math.min(height, last); at++) {
    const hash = await blocks.hashAt(at);
    if (!hash) break;
    const found = await blocks.find(next.extrinsic, hash);
    if (found) {
      return {
        ...next,
        state: 'included',
        block: { height: at, hash },
        fee: found.fee.toString(),
        error: found.error,
      };
    }
    next.searched = at;
  }
  if (height > last + CONFIRMATIONS) next.state = 'expired';
  return next;
}
