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
  11: 'This code has run out. Ask for a new one.',
  12: 'This code is dated too far ahead.',
  13: 'The locked IANI is less than the network fee.',
  14: 'This code was already used.',
  15: 'The signature on this code is wrong.',
};
/** Why the goods rules refused something, by the number the chain gives. */
const refusal = (code: number) => REFUSED[code] ?? null;

/** Why the node would not take a customer's signed order, from what it said. */
export function orderRefusal(said: string): string | null {
  // The same code makes the same transaction, and the node still knows the first one.
  if (/already imported/i.test(said)) return refusal(14);
  if (/temporarily banned/i.test(said)) return 'This code no longer works. Ask for a new one.';
  if (/priority/i.test(said)) {
    return 'Another order from this customer is on its way. Wait for the next block.';
  }
  const code = /Custom error: (\d+)/.exec(said)?.[1];
  return code ? refusal(Number(code)) : null;
}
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
  '3.0': 'iaa',
  '4.0': 'iaa',
  '4.1': 'ia',
  '5.0': 'ui',
  '5.1': 'uiua',
  '5.2': 'uiiu',
  '5.3': 'uuiu',
  '5.4': 'ua',
  '5.5': 'u',
  '5.6': 'uiua',
  '5.7': 'uiiuuaa',
};

interface Happening {
  /** The transaction that caused it, or null for the block itself. */
  tx: number | null;
  /** Pallet and event number, such as 5.1. */
  name: string;
  fields: (Uint8Array | bigint | number)[];
  error?: string;
}

const WORKED = '0.0';
const FAILED = '0.1';
const FEE_PAID = '3.0';
const TRANSFER = '2.2';
const BOUGHT = '5.1';
const SENT = '5.2';
const REDEEMED = '5.7';

function* happenings(events: Uint8Array): Generator<Happening> {
  const r = new Reader(events);
  for (let left = r.compact(); left > 0n; left--) {
    const tx = r.u8() === 0 ? r.u32() : null;
    const name = `${r.u8()}.${r.u8()}`;
    const happening: Happening = { tx, name, fields: [] };
    if (name === WORKED) info(r);
    else if (name === FAILED) {
      happening.error = dispatchError(r);
      info(r);
    } else {
      const layout = LAYOUTS[name];
      if (!layout) throw new Error(`Unknown event ${name}`);
      happening.fields = [...layout].map((field) =>
        field === 'i' ? r.id() : field === 'a' ? r.u128() : field === 'u' ? r.u64() : r.u8(),
      );
    }
    r.list(r.id); // topics
    yield happening;
  }
}

/** What happened to transaction number `index` of the block. */
export function outcome(events: Uint8Array, index: number): Outcome {
  let fee = 0n;
  for (const { tx, name, fields, error } of happenings(events)) {
    if (tx !== index) continue;
    if (name === FEE_PAID) fee = fields[1] as bigint;
    else if (name === REDEEMED) fee = fields[6] as bigint;
    else if (name === WORKED || name === FAILED) return { fee, error: error ?? null };
  }
  throw new Error('The block has no result for this transaction.');
}

/** Something another person's transaction brought to this account. */
export interface Incoming {
  tx: number;
  from: Uint8Array;
  /** IANI that arrived with it. */
  amount: bigint;
  /** Goods that were sent here, that this account sold, or that it used up with
   *  the signed order numbered `used`. */
  goods?: { id: bigint; units: bigint; sold: boolean; used?: bigint };
}

/** Everything the block brought to `me`. `sells` tells which listings are theirs. */
export function incoming(
  events: Uint8Array,
  me: Uint8Array,
  sells: (goods: bigint) => boolean,
): Incoming[] {
  const mine = (id: unknown) => (id as Uint8Array).every((byte, i) => byte === me[i]);
  const found = new Map<number, Incoming>();
  const payers = new Map<number, Uint8Array>();
  const failed = new Set<number>();
  const at = (tx: number, from: Uint8Array) => {
    if (!found.has(tx)) found.set(tx, { tx, from, amount: 0n });
    return found.get(tx)!;
  };
  for (const { tx, name, fields } of happenings(events)) {
    if (tx === null) continue;
    if (name === FEE_PAID) payers.set(tx, fields[0] as Uint8Array);
    else if (name === FAILED) failed.add(tx);
    else if (name === TRANSFER && mine(fields[1])) {
      at(tx, fields[0] as Uint8Array).amount += fields[2] as bigint;
    } else if (name === SENT && mine(fields[2])) {
      at(tx, fields[1] as Uint8Array).goods = {
        id: fields[0] as bigint,
        units: fields[3] as bigint,
        sold: false,
      };
    } else if (name === REDEEMED && mine(fields[1])) {
      at(tx, fields[2] as Uint8Array).goods = {
        id: fields[0] as bigint,
        units: fields[3] as bigint,
        sold: false,
        used: fields[4] as bigint,
      };
    } else if (name === BOUGHT && sells(fields[0] as bigint)) {
      at(tx, fields[1] as Uint8Array).goods = {
        id: fields[0] as bigint,
        units: fields[2] as bigint,
        sold: true,
      };
    }
  }
  // What this account did itself is already in its activity.
  return [...found.values()].filter(({ tx }) => {
    const payer = payers.get(tx);
    return !failed.has(tx) && !(payer && mine(payer));
  });
}
