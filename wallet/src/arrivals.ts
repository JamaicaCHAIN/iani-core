// Notices what other people send to this account, by reading each new block. It
// asks the node about whole blocks, so it never has to name the account.

import { CONFIRMATIONS } from './activity.ts';
import { incoming } from './chain/events.ts';
import type { Listing } from './chain/node.ts';
import { same } from './words.ts';
import { toAddress } from './keys.ts';

/** Money or goods that arrived. Amounts are text so it can be stored. */
export interface Arrival {
  key: string;
  /** Address it came from. */
  from: string;
  amount: string;
  /** `used` is the number of the signed order that spent them. */
  goods?: { id: string; units: string; sold: boolean; used?: string };
  block: { height: number; hash: string };
  /** Unix seconds, worked out from the block's distance to the newest one. */
  at: number;
}

export interface Seen {
  /** Newest block read, or null before the first look. */
  last: { height: number; hash: string } | null;
  arrivals: Arrival[];
}

export const NOTHING_SEEN: Seen = { last: null, arrivals: [] };

/** Nodes forget what happened in blocks older than about 256. */
const REACH = 200;
/** Blocks read in one go, so catching up doesn't hold up the screen. */
const STEP = 20;
const KEPT = 50;

export interface Blocks {
  hashAt(height: number): Promise<string | null>;
  events(hash: string): Promise<Uint8Array | null>;
}

export interface Now {
  height: number;
  /** Unix seconds. */
  time: number;
  spacing: number;
  me: Uint8Array;
  listings: Listing[];
}

/** Reads the next few blocks. Call again until `last` reaches the newest one. */
export async function look(seen: Seen, now: Now, blocks: Blocks): Promise<Seen> {
  let { last, arrivals } = seen;
  if (!last) {
    // A new wallet starts from here. Its past is not on this device.
    const hash = await blocks.hashAt(now.height);
    return hash ? { last: { height: now.height, hash }, arrivals } : seen;
  }
  let next = last.height + 1;
  if (last.height > now.height || (await blocks.hashAt(last.height)) !== last.hash) {
    // That block was replaced. Read the last few again.
    next = Math.max(Math.min(last.height, now.height) - CONFIRMATIONS + 1, 1);
    arrivals = arrivals.filter((a) => a.block.height < next);
  }
  next = Math.max(next, now.height - REACH);
  const end = Math.min(next + STEP - 1, now.height);
  const sells = (id: bigint) => now.listings.some((l) => l.id === id && same(l.seller, now.me));
  const read = await Promise.all(
    Array.from({ length: Math.max(end - next + 1, 0) }, async (_, i) => {
      const height = next + i;
      const hash = await blocks.hashAt(height);
      if (!hash) return null;
      // A block the node has dropped can't be read. The balance is still right.
      const events = await blocks.events(hash).catch((error: Error) => {
        if (/reach the node/.test(error.message)) throw error;
        return null;
      });
      const found = events ? incoming(events, now.me, sells) : [];
      return {
        block: { height, hash },
        found: found.map(
          (one): Arrival => ({
            key: `${hash}-${one.tx}`,
            from: toAddress(one.from),
            amount: `${one.amount}`,
            ...(one.goods && {
              goods: {
                id: `${one.goods.id}`,
                units: `${one.goods.units}`,
                sold: one.goods.sold,
                ...(one.goods.used !== undefined && { used: `${one.goods.used}` }),
              },
            }),
            block: { height, hash },
            at: now.time - (now.height - height) * now.spacing,
          }),
        ),
      };
    }),
  );
  for (const one of read) {
    if (!one) break;
    last = one.block;
    arrivals = [...one.found, ...arrivals];
  }
  return { last, arrivals: arrivals.slice(0, KEPT) };
}
