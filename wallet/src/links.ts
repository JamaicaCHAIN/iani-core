// What LIGNUM puts in QR codes. Each is an ordinary web link, so a phone's
// own camera app can open it, and the part after # never reaches a server.

import { base64urlnopad } from '@scure/base';
import { orderMessage, type SignedOrder } from './chain/calls.ts';
import { fromHex, utf8 } from './chain/codec.ts';
import type { Listing } from './chain/node.ts';
import { fromAddress, toAddress, verify, type Account } from './keys.ts';
import { same } from './words.ts';

export type Link =
  | { page: 'goods'; id: bigint }
  | { page: 'pay'; to: string }
  | { page: 'check'; order: bigint; proof: Proof | null }
  | { page: 'redeem'; order: Carried; signature: Uint8Array };

/** A signed order as a code carries it. The seller is whoever made the listing. */
export type Carried = Omit<SignedOrder, 'seller'>;

/** Shows that whoever holds up the code holds the key that placed the order. */
export interface Proof {
  /** Unix seconds. */
  time: number;
  signature: Uint8Array;
}

/** Seconds a code is good for, either side, to allow for phone clocks. */
export const FRESH = 120;

// No transaction starts with these bytes, so this signature can never be one.
const message = (genesis: string, order: bigint, time: number) =>
  utf8(`IANI order code\nnetwork ${genesis}\norder ${order}\ntime ${time}`);

export function prove(account: Account, genesis: string, order: bigint, time: number): Proof {
  return { time, signature: account.sign(message(genesis, order, time)) };
}

export type Verdict = 'good' | 'old' | 'wrong' | 'missing';

export function check(
  proof: Proof | null,
  holder: Uint8Array,
  genesis: string,
  order: bigint,
  now: number,
): Verdict {
  if (!proof) return 'missing';
  if (!verify(proof.signature, message(genesis, order, proof.time), holder)) return 'wrong';
  return Math.abs(now - proof.time) <= FRESH ? 'good' : 'old';
}

export type Judged = 'good' | 'unknown' | 'other' | 'over' | 'wrong';

/** What a seller's phone can tell about a signed order by itself. */
export function judge(
  link: Extract<Link, { page: 'redeem' }>,
  listing: Listing | undefined,
  me: Uint8Array,
  genesis: string,
  height: number,
): Judged {
  if (!listing) return 'unknown';
  if (!same(listing.seller, me)) return 'other';
  const message = orderMessage(fromHex(genesis), { ...link.order, seller: listing.seller });
  if (!verify(link.signature, message, link.order.holder)) return 'wrong';
  // It has to fit in the next block.
  return height < Math.min(link.order.lastBlock, listing.expiresAt) ? 'good' : 'over';
}

export function write(link: Link): string {
  switch (link.page) {
    case 'goods':
      return `#/goods/${link.id}`;
    case 'pay':
      return `#/pay/${link.to}`;
    case 'redeem': {
      const { goods, units, number, lastBlock, holder } = link.order;
      const signature = base64urlnopad.encode(link.signature);
      return `#/redeem/${goods}/${units}/${number}/${lastBlock}/${toAddress(holder)}/${signature}`;
    }
    case 'check': {
      const { proof } = link;
      const query = proof ? `/${proof.time}/${base64urlnopad.encode(proof.signature)}` : '';
      return `#/check/${link.order}${query}`;
    }
  }
}

/** Accepts a full link, just its # part, or a bare address. */
export function read(text: string): Link | null {
  if (fromAddress(text)) return { page: 'pay', to: text.trim() };
  const hash = text.slice(Math.max(text.indexOf('#'), 0));
  const [, page, first = '', time, signature] = hash.split('/');
  if (page === 'pay') return fromAddress(first) ? { page, to: first } : null;
  if (!/^\d{1,20}$/.test(first)) return null;
  if (page === 'goods') return { page, id: BigInt(first) };
  if (page === 'redeem') return readRedeem(hash);
  if (page !== 'check') return null;
  let proof: Proof | null = null;
  if (time && signature && /^\d{1,12}$/.test(time)) {
    try {
      proof = { time: Number(time), signature: base64urlnopad.decode(signature) };
    } catch {
      // A damaged proof is no proof.
    }
  }
  return { page, order: BigInt(first), proof };
}

function readRedeem(hash: string): Link | null {
  const [, , goods, units, number, last, address = '', signature = ''] = hash.split('/');
  const numbers = [goods, units, number].map((text) => text ?? '');
  const holder = fromAddress(address);
  if (!holder || !numbers.every((text) => /^\d{1,20}$/.test(text))) return null;
  if (!last || !/^\d{1,12}$/.test(last)) return null;
  const [id, count, unique] = numbers.map(BigInt) as [bigint, bigint, bigint];
  if ([id, count, unique].some((n) => n >= 2n ** 64n)) return null;
  try {
    return {
      page: 'redeem',
      order: { goods: id, units: count, number: unique, lastBlock: Number(last), holder },
      signature: base64urlnopad.decode(signature),
    };
  } catch {
    return null;
  }
}
