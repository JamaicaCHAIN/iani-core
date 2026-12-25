// The open wallet: what is stored, what the chain says, and signing. It knows
// nothing about screens, so the web page and the phone app share it.

import { blake2b } from '@noble/hashes/blake2.js';
import { randomBytes } from '@noble/hashes/utils.js';
import { advance, settled, type Entry } from './activity.ts';
import { look, NOTHING_SEEN, type Seen } from './arrivals.ts';
import type { Ask } from './asks.ts';
import {
  calls,
  carried,
  extrinsic,
  ORDER_LIFE,
  orderMessage,
  signingPayload,
  type Context,
} from './chain/calls.ts';
import { fromHex, Reader, toHex } from './chain/codec.ts';
import { refusal } from './chain/events.ts';
import { Node, type Listing, type Network, type Snapshot } from './chain/node.ts';
import type { Account, Vault } from './keys.ts';
import { write, type Link } from './links.ts';
import { plural, who } from './words.ts';

/** An order this account signed and is showing as a code. */
export interface Shown {
  number: string;
  goods: string;
  units: string;
  lastBlock: number;
  /** What the code says. */
  link: string;
}

export interface State {
  vault: Vault | null;
  account: Account | null;
  nodeUrl: string;
  network: Network | null;
  snapshot: Snapshot | null;
  problem: string | null;
  /** What this account sent from this device. */
  activity: Entry[];
  /** What others sent to it while this device was watching. */
  seen: Seen;
  /** Signed orders, newest first. */
  shown: Shown[];
  ask: Ask | null;
}

/** Where a device keeps things between visits. The vault inside is encrypted. */
export interface Storage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  /** Removes everything this wallet ever stored. */
  clear(): void;
}

const VAULT = 'jamwallet.vault';
const NODE = 'jamwallet.node';

let storage: Storage;
let defaultNode = '';

function load<T>(key: string): T | null {
  try {
    return JSON.parse(storage.get(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

let state: State = {
  vault: null,
  account: null,
  nodeUrl: '',
  network: null,
  snapshot: null,
  problem: null,
  activity: [],
  seen: NOTHING_SEEN,
  shown: [],
  ask: null,
};
const NOTHING_READ = { network: null, snapshot: null, activity: [], seen: NOTHING_SEEN, shown: [] };
const watchers = new Set<(s: State) => void>();

export const get = () => state;

/** Tells the wallet where it runs. Call once, before anything else. */
export function begin(where: Storage, node: string) {
  storage = where;
  defaultNode = node;
  set({ vault: load<Vault>(VAULT), nodeUrl: load<string>(NODE) ?? defaultNode });
}

export function set(change: Partial<State>) {
  state = { ...state, ...change };
  for (const watcher of watchers) watcher(state);
}

/** Runs `watcher` after every change. Returns a function that stops it. */
export function watch(watcher: (s: State) => void): () => void {
  watchers.add(watcher);
  return () => void watchers.delete(watcher);
}

export const explain = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong.';

// ---- keys

export function saveVault(vault: Vault, account: Account) {
  storage.set(VAULT, JSON.stringify(vault));
  signIn(account, vault);
}

export function signIn(account: Account, vault = state.vault) {
  set({ ...NOTHING_READ, vault, account, ask: null });
  void refresh();
}

export const signOut = () => set({ account: null, network: null, snapshot: null, ask: null });

export function forgetWallet() {
  storage.clear();
  set({ vault: null, nodeUrl: defaultNode });
  signOut();
}

export function useNode(url: string) {
  const nodeUrl = url || defaultNode;
  if (url) storage.set(NODE, JSON.stringify(url));
  else storage.remove(NODE);
  set({ ...NOTHING_READ, nodeUrl, problem: null });
  void refresh();
}

// ---- what the chain says

const keyFor = (what: 'activity' | 'seen' | 'shown', network: Network, account: Account) =>
  `jamwallet.${what}.${network.genesis.slice(2, 18)}.${account.address}`;

function keepActivity(network: Network, account: Account, activity: Entry[]) {
  const kept = activity.slice(0, 50);
  storage.set(keyFor('activity', network, account), JSON.stringify(kept));
  set({ activity: kept });
}

let running: Promise<void> | null = null;

/** Reads the chain again. Calls that overlap share one round. */
export function refresh(): Promise<void> {
  running ??= read().finally(() => (running = null));
  return running;
}

async function read() {
  const { account, nodeUrl } = state;
  if (!account) return;
  // The person may lock the wallet or change node while this waits.
  const stale = () => state.account !== account || state.nodeUrl !== nodeUrl;
  const node = new Node(nodeUrl);
  try {
    let { network } = state;
    if (!network) {
      network = await node.network();
      if (stale()) return;
      set({
        network,
        activity: load<Entry[]>(keyFor('activity', network, account)) ?? [],
        seen: load<Seen>(keyFor('seen', network, account)) ?? NOTHING_SEEN,
        shown: load<Shown[]>(keyFor('shown', network, account)) ?? [],
      });
    }
    const snapshot = await node.snapshot(account.id);
    if (stale()) return;
    set({ snapshot, problem: null });
    for (const entry of state.activity.filter((e) => !settled(e))) {
      const next = await advance(entry, snapshot.height, node);
      if (stale()) return;
      const activity = state.activity.map((e) => (e.hash === next.hash ? next : e));
      keepActivity(network, account, activity);
    }
    const now = {
      height: snapshot.height,
      time: Math.floor(Date.now() / 1000),
      spacing: network.spacing,
      me: account.id,
      listings: snapshot.listings,
    };
    const seen = await look(state.seen, now, node);
    if (stale()) return;
    if (seen.last?.hash !== state.seen.last?.hash) {
      storage.set(keyFor('seen', network, account), JSON.stringify(seen));
      set({ seen });
    }
  } catch (error) {
    if (!stale()) set({ problem: explain(error) });
  }
}

// ---- signing

const blake256 = (data: Uint8Array) => blake2b(data, { dkLen: 32 });

/** Blocks behind the newest one that a lifetime is counted from, so a short
 *  reorganisation does not invalidate the signature. */
const ANCHOR = 4;

async function context(node: Node, account: Account, network: Network): Promise<Context> {
  const [nonce, best] = await Promise.all([node.nextNonce(account.address), node.best()]);
  const birth = Math.max(best.height - ANCHOR, 0);
  const birthHash = await node.hashAt(birth);
  if (!birthHash) throw new Error('The node is missing a block.');
  const { spec } = network;
  return { spec, genesis: fromHex(network.genesis), nonce, birth, birthHash: fromHex(birthHash) };
}

function ready() {
  const { account, network, nodeUrl } = state;
  if (!account || !network) throw new Error('Not connected yet. Try again in a moment.');
  return { account, network, node: new Node(nodeUrl) };
}

export async function quoteFee({ call }: Ask): Promise<bigint> {
  if (!(call instanceof Uint8Array)) return 0n;
  const { account, network, node } = ready();
  const ctx = await context(node, account, network);
  // Fees depend on size, so an empty signature gets the same quote.
  return node.fee(extrinsic(call, ctx, account.id, new Uint8Array(64)));
}

/** Signs, then sends or shows it. Returns its hash, or the order's number. */
export async function send(ask: Ask): Promise<string> {
  if (!(ask.call instanceof Uint8Array)) return show(ask.call.listing, ask.call.units);
  const { account, network, node } = ready();
  const ctx = await context(node, account, network);
  const signature = account.sign(signingPayload(ask.call, ctx, blake256));
  const signed = extrinsic(ask.call, ctx, account.id, signature);
  const hash = toHex(blake256(signed));
  const entry: Entry = {
    hash,
    title: ask.title,
    extrinsic: toHex(signed),
    from: ctx.birth + 1,
    searched: ctx.birth,
    state: 'pending',
    at: Math.floor(Date.now() / 1000),
    rows: ask.rows,
    cost: `${ask.cost}`,
    ...(ask.brings && { brings: { goods: `${ask.brings.goods}`, units: `${ask.brings.units}` } }),
    page: ask.next(hash),
  };
  await submit(entry, signed);
  return hash;
}

async function submit(entry: Entry, transaction: Uint8Array) {
  const { account, network, node } = ready();
  // Written down first: if the reply is lost, the node may still have it.
  keepActivity(network, account, [entry, ...state.activity]);
  try {
    await node.submit(transaction);
  } catch (error) {
    if (!/reach the node/.test(explain(error))) {
      keepActivity(
        network,
        account,
        state.activity.filter((e) => e.hash !== entry.hash),
      );
      throw error;
    }
  }
  void refresh();
}

// ---- one scan at the counter

/** A code for this listing that a seller could still use, if there is one. */
export const showing = ({ shown, seen, snapshot }: State, goods: bigint) =>
  shown.find(
    (o) =>
      o.goods === `${goods}` &&
      snapshot !== null &&
      snapshot.height <= o.lastBlock &&
      !seen.arrivals.some((a) => a.goods?.used === o.number),
  );

async function show(listing: Listing, units: bigint): Promise<string> {
  const { account, network, node } = ready();
  // Two live codes could use up two units. One at a time.
  const live = showing(state, listing.id);
  if (live) return live.number;
  const { height } = await node.best();
  const order = {
    goods: listing.id,
    units,
    holder: account.id,
    seller: listing.seller,
    number: new Reader(randomBytes(8)).u64(),
    lastBlock: height + ORDER_LIFE,
  };
  const signature = account.sign(orderMessage(fromHex(network.genesis), order));
  const shown: Shown = {
    number: `${order.number}`,
    goods: `${order.goods}`,
    units: `${units}`,
    lastBlock: order.lastBlock,
    link: write({ page: 'redeem', order, signature }),
  };
  const all = [shown, ...state.shown].slice(0, 20);
  storage.set(keyFor('shown', network, account), JSON.stringify(all));
  set({ shown: all });
  return shown.number;
}

/** Sends a customer's signed order. The seller signs nothing and pays nothing. */
export async function redeem(link: Extract<Link, { page: 'redeem' }>, listing: Listing) {
  const { node } = ready();
  const { order, signature } = link;
  if ((await node.holding(order.goods, order.holder)) < order.units) {
    throw new Error('This customer no longer holds that token. Do not hand anything over.');
  }
  const { height } = await node.best();
  const transaction = carried(calls.redeem({ ...order, seller: listing.seller }, signature));
  const hash = toHex(blake256(transaction));
  // Scanned twice. The first one is already on its way.
  if (state.activity.some((e) => e.hash === hash && e.state !== 'expired')) {
    throw new Error('You already took this order.');
  }
  const entry: Entry = {
    hash,
    title: `Handed over ${plural(order.units, listing.symbol)}`,
    extrinsic: toHex(transaction),
    from: height,
    until: order.lastBlock,
    searched: height - 1,
    state: 'pending',
    at: Math.floor(Date.now() / 1000),
    rows: [
      ['Handed over', plural(order.units, listing.symbol)],
      ['To', who(order.holder)],
    ],
  };
  try {
    await submit(entry, transaction);
  } catch (error) {
    const code = /Custom error: (\d+)/.exec(explain(error))?.[1];
    const why = code && refusal(Number(code));
    if (why) throw new Error(why);
    if (/priority/i.test(explain(error))) {
      throw new Error('Another order from this customer is on its way. Wait for the next block.');
    }
    throw error;
  }
}
