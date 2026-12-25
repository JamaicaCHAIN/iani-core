// Everything LIGNUM can sign, and nothing else. The numbers are the call
// positions in runtime/src/lib.rs and pallets/goods/src/lib.rs. A test there
// checks these encodings against the runtime (tests/encoding.json).

import { bytes, compact, join, u128, u16, u32, u64, u8, utf8 } from './codec.ts';

/**
 * Rules this wallet was written for. It refuses to sign for any others. The
 * first test network reports the chain's earlier name.
 */
export const RULES = { names: ['jamaicachain', 'iani'], specs: [1, 2], transaction: 1 };

/** First rules under which a seller can redeem a signed order in one step. */
export const ONE_SCAN = 2;

/** Taken out of the locked IANI for each order redeemed. Checked against the runtime. */
export const REDEEM_FEE = 159_932n;

/** Blocks a signed order is good for, counting from the newest one. */
export const ORDER_LIFE = 10;

/** What a holder signs at the counter. The chain accepts each one once. */
export interface SignedOrder {
  goods: bigint;
  units: bigint;
  holder: Uint8Array;
  seller: Uint8Array;
  /** Picked at random, so no two orders are the same. */
  number: bigint;
  lastBlock: number;
}

const orderBytes = (o: SignedOrder) =>
  join(u64(o.goods), u64(o.units), o.holder, o.seller, u64(o.number), u64(BigInt(o.lastBlock)));

/** No transaction starts with these bytes, so the signature is good for nothing else. */
export const orderMessage = (genesis: Uint8Array, order: SignedOrder) =>
  join(utf8('IANI redeem order v1'), genesis, orderBytes(order));

/** Names a listing cannot use: the coin, and what the first test network calls it. */
export const COIN_NAMES = ['IANI', 'JMC'];

/** Blocks a transaction stays valid for. It can never be replayed after that. */
export const LIFETIME = 64;

export interface NewListing {
  symbol: string;
  redeemsFor: string;
  /** Atomic IANI per unit. */
  price: bigint;
  /** Hundredths of a percent paid to the seller at sale. */
  upfrontBps: number;
  maxUnits: bigint;
  expiresAt: bigint;
}

const BALANCES = 2;
const GOODS = 5;
const ACCOUNT_ID = u8(0);

const goods = (index: number, ...args: Uint8Array[]) => join(u8(GOODS), u8(index), ...args);

export const calls = {
  /** Refused by the chain if it would empty the sender's account. */
  pay: (to: Uint8Array, amount: bigint) =>
    join(u8(BALANCES), u8(3), ACCOUNT_ID, to, compact(amount)),
  list: (l: NewListing) =>
    goods(
      0,
      bytes(utf8(l.symbol)),
      bytes(utf8(l.redeemsFor)),
      u128(l.price),
      u16(l.upfrontBps),
      u64(l.maxUnits),
      u64(l.expiresAt),
    ),
  buy: (id: bigint, units: bigint) => goods(1, u64(id), u64(units)),
  send: (id: bigint, to: Uint8Array, units: bigint) => goods(2, u64(id), to, u64(units)),
  present: (id: bigint, units: bigint) => goods(3, u64(id), u64(units)),
  fulfil: (redemption: bigint) => goods(4, u64(redemption)),
  cancel: (redemption: bigint) => goods(5, u64(redemption)),
  redeem: (order: SignedOrder, signature: Uint8Array) =>
    goods(7, orderBytes(order), u8(0), signature),
  refund: (id: bigint, units: bigint) => goods(6, u64(id), u64(units)),
};

export interface Context {
  spec: number;
  genesis: Uint8Array;
  nonce: number;
  /** Block the lifetime is counted from. */
  birth: number;
  birthHash: Uint8Array;
}

function era(birth: number): Uint8Array {
  // Period 64 is written as log2(64) - 1, followed by the place within it.
  return u16(5 | (birth % LIFETIME << 4));
}

/** What the key signs. It names the network, the counter and the last block. */
export function signingPayload(
  call: Uint8Array,
  ctx: Context,
  hash: (data: Uint8Array) => Uint8Array,
): Uint8Array {
  const payload = join(
    call,
    era(ctx.birth),
    compact(ctx.nonce),
    compact(0), // no tip
    u32(ctx.spec),
    u32(RULES.transaction),
    ctx.genesis,
    ctx.birthHash,
  );
  return payload.length > 256 ? hash(payload) : payload;
}

/** A transaction with no sender. The holder's signature inside it is enough. */
export function carried(call: Uint8Array): Uint8Array {
  const GENERAL_V5 = u8(0x45);
  const none = compact(0);
  // Version of the extensions, then no expiry, counter or tip of its own.
  return bytes(join(GENERAL_V5, u8(0), u8(0), none, none, call));
}

export function extrinsic(
  call: Uint8Array,
  ctx: Context,
  signer: Uint8Array,
  signature: Uint8Array,
): Uint8Array {
  const SIGNED_V4 = u8(0x84);
  const ED25519 = u8(0);
  return bytes(
    join(
      SIGNED_V4,
      ACCOUNT_ID,
      signer,
      ED25519,
      signature,
      era(ctx.birth),
      compact(ctx.nonce),
      compact(0),
      call,
    ),
  );
}
