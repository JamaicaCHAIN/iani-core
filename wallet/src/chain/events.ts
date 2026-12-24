// Reads the events a block leaves behind, only to learn whether a transaction
// worked and what it cost. Layouts follow the pinned Polkadot SDK (stable2612).

import { Reader } from './codec.ts';

export interface Outcome {
  fee: bigint;
  /** Why the chain refused it, or null if it worked. */
  error: string | null;
}

const REFUSED: Record<number, string> = {
  0: 'There is no such listing.',
  1: 'That order is no longer open.',
  2: 'There are not enough units.',
  3: 'The listing breaks one of the rules.',
  4: 'Choose at least one unit.',
  5: 'It sold out first.',
  6: 'The listing has expired.',
  7: 'The listing has not expired yet.',
  8: 'This account is not allowed to do that.',
  9: 'It is too early. The seller still has time to answer.',
  10: 'The numbers are too large.',
};
const GOODS = 5;

function dispatchError(r: Reader): string {
  const kind = r.u8();
  switch (kind) {
    case 3: {
      const pallet = r.u8();
      const code = r.take(4)[0]!;
      const known = pallet === GOODS ? REFUSED[code] : undefined;
      return known ?? `The chain refused it (module ${pallet}, error ${code}).`;
    }
    case 7:
      r.u8();
      return 'There is not enough IANI in the account.';
    case 8:
    case 9:
    case 14:
      r.u8();
  }
  return `The chain refused it (error ${kind}).`;
}

function info(r: Reader) {
  r.compact();
  r.compact();
  r.take(2);
}

// i: account or hash, a: amount, u: u64, b: one byte
const LAYOUTS: Record<string, string> = {
  '0.2': 'i',
  '0.3': 'i',
  '0.4': 'i',
  '0.5': 'ii',
  '0.6': 'ib',
  '2.0': 'ia',
  '2.1': 'ia',
  '2.2': 'iia',
  '2.3': 'ia',
  '2.4': 'ia',
  '2.5': 'ia',
  '2.6': 'iiab',
  '2.7': 'ia',
  '2.8': 'ia',
  '2.9': 'ia',
  '2.10': 'ia',
  '2.11': 'a',
  '2.12': 'ia',
  '2.13': 'a',
  '2.14': 'ia',
  '2.15': 'ia',
  '2.16': 'i',
  '2.17': 'a',
  '2.18': 'a',
  '4.0': 'iaa',
  '4.1': 'ia',
  '5.0': 'ui',
  '5.1': 'uiua',
  '5.2': 'uiiu',
  '5.3': 'uuiu',
  '5.4': 'ua',
  '5.5': 'u',
  '5.6': 'uiua',
};

/** What happened to transaction number `index` of the block. */
export function outcome(events: Uint8Array, index: number): Outcome {
  const r = new Reader(events);
  let fee = 0n;
  for (let left = r.compact(); left > 0n; left--) {
    const phase = r.u8();
    const mine = phase === 0 && r.u32() === index;
    const pallet = r.u8();
    const event = r.u8();
    if (pallet === 0 && event === 0) {
      info(r);
      if (mine) return { fee, error: null };
    } else if (pallet === 0 && event === 1) {
      const error = dispatchError(r);
      info(r);
      if (mine) return { fee, error };
    } else if (pallet === 3 && event === 0) {
      r.id();
      const paid = r.u128();
      r.u128();
      if (mine) fee = paid;
    } else {
      const layout = LAYOUTS[`${pallet}.${event}`];
      if (!layout) throw new Error(`Unknown event ${pallet}.${event}`);
      for (const field of layout) {
        if (field === 'i') r.id();
        else if (field === 'a') r.u128();
        else if (field === 'u') r.u64();
        else r.u8();
      }
    }
    r.list(r.id); // topics
  }
  throw new Error('The block has no result for this transaction.');
}
