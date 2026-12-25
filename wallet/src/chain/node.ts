// Talks to a node over plain HTTP. The node only ever sees finished, signed
// transactions and the public questions below.

import { blake2b } from '@noble/hashes/blake2.js';
import { fromHex, join, Reader, toHex, u64, utf8 } from './codec.ts';
import { RULES } from './calls.ts';
import { outcome, type Outcome } from './events.ts';
import { xxh64 } from './xxhash.ts';

export interface Listing {
  id: bigint;
  seller: Uint8Array;
  symbol: string;
  redeemsFor: string;
  price: bigint;
  upfrontBps: number;
  maxUnits: bigint;
  /** Last block at which it can be bought or presented. */
  expiresAt: number;
  sold: bigint;
  redeemed: bigint;
  refunded: bigint;
  escrow: bigint;
}

/** Units a holder has presented and the seller has not answered yet. */
export interface Order {
  id: bigint;
  goods: bigint;
  holder: Uint8Array;
  units: bigint;
  openedAt: number;
}

export interface Snapshot {
  height: number;
  balance: bigint;
  listings: Listing[];
  /** Units this account holds, by listing number. */
  held: Map<bigint, bigint>;
  orders: Order[];
}

export interface Network {
  genesis: string;
  /** Version of the rules it runs. */
  spec: number;
  /** Seconds between blocks when on schedule. */
  spacing: number;
  /** Blocks before a holder can take back an unanswered order. */
  window: number;
}

const twox64 = (data: Uint8Array) => u64(xxh64(data, 0n));
const twox128 = (data: Uint8Array) => join(u64(xxh64(data, 0n)), u64(xxh64(data, 1n)));
const item = (pallet: string, name: string) => join(twox128(utf8(pallet)), twox128(utf8(name)));

const byNumber = (id: bigint) => join(twox64(u64(id)), u64(id));
const byAccount = (id: Uint8Array) => join(blake2b(id, { dkLen: 16 }), id);

export const keys = {
  account: (who: Uint8Array) => join(item('System', 'Account'), byAccount(who)),
  events: () => item('System', 'Events'),
  rules: () => item('Mining', 'NetworkRules'),
  window: () => item('Goods', 'RedemptionWindow'),
  nextGoods: () => item('Goods', 'NextGoods'),
  goods: (id: bigint) => join(item('Goods', 'Goods'), byNumber(id)),
  holding: (id: bigint, who: Uint8Array) =>
    join(item('Goods', 'Holdings'), byNumber(id), byAccount(who)),
  orders: () => item('Goods', 'Redemptions'),
};

/** Text written by strangers: drop anything that could disguise what it says. */
const plain = (data: Uint8Array) =>
  new TextDecoder().decode(data).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '');

export function readListing(id: bigint, data: Uint8Array): Listing {
  const r = new Reader(data);
  return {
    id,
    seller: r.id(),
    symbol: plain(r.bytes()),
    redeemsFor: plain(r.bytes()),
    price: r.u128(),
    upfrontBps: r.u16(),
    maxUnits: r.u64(),
    expiresAt: Number(r.u64()),
    sold: r.u64(),
    redeemed: r.u64(),
    refunded: r.u64(),
    escrow: r.u128(),
  };
}

export function readOrder(id: bigint, data: Uint8Array): Order {
  const r = new Reader(data);
  return { id, goods: r.u64(), holder: r.id(), units: r.u64(), openedAt: Number(r.u64()) };
}

/** IANI locked behind one unit. Same rounding as `crates/rules/src/goods.rs`. */
export function lockedPerUnit(l: Pick<Listing, 'price' | 'upfrontBps'>): bigint {
  const bps = BigInt(l.upfrontBps);
  return l.price - ((l.price / 10_000n) * bps + ((l.price % 10_000n) * bps) / 10_000n);
}

const PAGE = 500;

export class Node {
  constructor(readonly url: string) {}

  private async rpc<T>(method: string, ...params: unknown[]): Promise<T> {
    let reply: { result?: T; error?: { message: string; data?: unknown } };
    try {
      const response = await fetch(this.url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        signal: AbortSignal.timeout(20_000),
      });
      reply = await response.json();
    } catch {
      throw new Error('Cannot reach the node.');
    }
    if (reply.error) {
      const { message, data } = reply.error;
      // Some refusals carry only the name of a Rust type there.
      const plain = typeof data === 'string' && !data.startsWith('Any ');
      throw new Error(`The node refused: ${plain ? data : message}`);
    }
    return reply.result as T;
  }

  hashAt = (height: number) => this.rpc<string | null>('chain_getBlockHash', height);

  async best(): Promise<{ height: number; hash: string }> {
    const hash = await this.rpc<string>('chain_getBlockHash');
    const header = await this.rpc<{ number: string }>('chain_getHeader', hash);
    return { height: Number(header.number), hash };
  }

  private async read(wanted: Uint8Array[], at: string): Promise<(Uint8Array | null)[]> {
    const names = wanted.map(toHex);
    const found = new Map<string, string | null>();
    for (let from = 0; from < names.length; from += PAGE) {
      const part = names.slice(from, from + PAGE);
      type Changes = { changes: [string, string | null][] }[];
      const sets = await this.rpc<Changes>('state_queryStorageAt', part, at);
      for (const set of sets) for (const [key, value] of set.changes) found.set(key, value);
    }
    return names.map((name) => {
      const value = found.get(name);
      return value ? fromHex(value) : null;
    });
  }

  /** Checks the node runs the rules this wallet knows. */
  async network(): Promise<Network> {
    type Version = { specName: string; specVersion: number; transactionVersion: number };
    const [version, genesis, best] = await Promise.all([
      this.rpc<Version>('state_getRuntimeVersion'),
      this.hashAt(0),
      this.best(),
    ]);
    if (
      !RULES.names.includes(version.specName) ||
      !RULES.specs.includes(version.specVersion) ||
      version.transactionVersion !== RULES.transaction
    ) {
      throw new Error('This node runs different rules from the ones this wallet knows.');
    }
    if (!genesis) throw new Error('The node has no first block.');
    const [rules, window] = await this.read([keys.rules(), keys.window()], best.hash);
    if (!rules || !window) throw new Error('The node is missing its network settings.');
    return {
      genesis,
      spec: version.specVersion,
      spacing: Number(new Reader(rules).u64()),
      window: Number(new Reader(window).u64()),
    };
  }

  /** Everything the screens show, all read at the same block. */
  async snapshot(who: Uint8Array): Promise<Snapshot> {
    const { height, hash } = await this.best();
    const [account, next, orders] = await Promise.all([
      this.read([keys.account(who)], hash),
      this.read([keys.nextGoods()], hash),
      this.orders(hash),
    ]);
    const count = next[0] ? new Reader(next[0]).u64() : 0n;
    const ids = Array.from({ length: Number(count) }, (_, i) => BigInt(i));
    const [goods, holdings] = await Promise.all([
      this.read(ids.map(keys.goods), hash),
      this.read(
        ids.map((id) => keys.holding(id, who)),
        hash,
      ),
    ]);
    const held = new Map<bigint, bigint>();
    ids.forEach((id, i) => {
      const units = holdings[i];
      if (units) held.set(id, new Reader(units).u64());
    });
    return {
      height,
      balance: account[0] ? readBalance(account[0]) : 0n,
      listings: ids.flatMap((id, i) => (goods[i] ? [readListing(id, goods[i])] : [])),
      held,
      orders,
    };
  }

  private async orders(at: string): Promise<Order[]> {
    const prefix = toHex(keys.orders());
    const names: string[] = [];
    for (let last: string | null = null; ; ) {
      const page: string[] = await this.rpc('state_getKeysPaged', prefix, PAGE, last, at);
      names.push(...page);
      if (page.length < PAGE) break;
      last = page[page.length - 1]!;
    }
    const wanted = names.map(fromHex);
    const values = await this.read(wanted, at);
    return wanted
      .flatMap((key, i) => {
        const id = new Reader(key.slice(-8)).u64();
        return values[i] ? [readOrder(id, values[i])] : [];
      })
      .sort((a, b) => Number(a.id - b.id));
  }

  /** Units of a listing that someone holds, at the newest block. */
  async holding(id: bigint, who: Uint8Array): Promise<bigint> {
    const { hash } = await this.best();
    const [units] = await this.read([keys.holding(id, who)], hash);
    return units ? new Reader(units).u64() : 0n;
  }

  nextNonce = (address: string) => this.rpc<number>('system_accountNextIndex', address);

  async fee(extrinsic: Uint8Array): Promise<bigint> {
    const info = await this.rpc<{ partialFee: string | number }>(
      'payment_queryInfo',
      toHex(extrinsic),
    );
    return BigInt(info.partialFee);
  }

  /** What a block left behind, or null if the node no longer keeps it. */
  async events(blockHash: string): Promise<Uint8Array | null> {
    return (await this.read([keys.events()], blockHash))[0] ?? null;
  }

  submit = (extrinsic: Uint8Array) => this.rpc<string>('author_submitExtrinsic', toHex(extrinsic));

  /** What happened to a transaction in this block, or null if it isn't there. */
  async find(extrinsic: string, blockHash: string): Promise<Outcome | null> {
    type Block = { block: { extrinsics: string[] } } | null;
    const block = await this.rpc<Block>('chain_getBlock', blockHash);
    const index = block?.block.extrinsics.indexOf(extrinsic) ?? -1;
    if (index < 0) return null;
    const events = await this.events(blockHash);
    if (!events) throw new Error('The block has no events.');
    return outcome(events, index);
  }
}

function readBalance(account: Uint8Array): bigint {
  const r = new Reader(account);
  r.take(16); // counter and reference counts
  return r.u128();
}
