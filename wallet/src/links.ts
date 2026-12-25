// What LIGNUM puts in QR codes. Each is an ordinary web link, so a phone's
// own camera app can open it, and the part after # never reaches a server.

import { base64urlnopad } from '@scure/base';
import { utf8 } from './chain/codec.ts';
import { fromAddress, verify, type Account } from './keys.ts';
import { readCard, writeCard, type Card } from './places.ts';

export type Link =
  | { page: 'goods'; id: bigint }
  | { page: 'pay'; to: string }
  | { page: 'check'; order: bigint; proof: Proof | null }
  | { page: 'shop'; card: Card };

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

export function write(link: Link): string {
  switch (link.page) {
    case 'goods':
      return `#/goods/${link.id}`;
    case 'pay':
      return `#/pay/${link.to}`;
    case 'shop':
      return `#/shop/${writeCard(link.card)}`;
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
  if (page === 'shop') {
    const card = readCard(first);
    return card && { page, card };
  }
  if (!/^\d{1,20}$/.test(first)) return null;
  if (page === 'goods') return { page, id: BigInt(first) };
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
