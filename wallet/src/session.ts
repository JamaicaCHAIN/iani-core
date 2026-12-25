// The open wallet: what is stored, what the chain says, and signing. It knows
// nothing about screens, so the web page and the phone app share it.

import { blake2b } from '@noble/hashes/blake2.js';
import { advance, settled, type Entry } from './activity.ts';
import { look, NOTHING_SEEN, type Seen } from './arrivals.ts';
import type { Ask } from './asks.ts';
import { extrinsic, signingPayload, type Context } from './chain/calls.ts';
import { fromHex, toHex } from './chain/codec.ts';
import { Node, type Network, type Snapshot } from './chain/node.ts';
import type { Account, Vault } from './keys.ts';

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
  ask: null,
};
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
  set({ vault, account, network: null, snapshot: null, activity: [], seen: NOTHING_SEEN, ask: null });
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
  set({ nodeUrl, network: null, snapshot: null, problem: null, activity: [], seen: NOTHING_SEEN });
  void refresh();
}

// ---- what the chain says

const keyFor = (what: 'activity' | 'seen', network: Network, account: Account) =>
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
  return { genesis: fromHex(network.genesis), nonce, birth, birthHash: fromHex(birthHash) };
}

function ready() {
  const { account, network, nodeUrl } = state;
  if (!account || !network) throw new Error('Not connected yet. Try again in a moment.');
  return { account, network, node: new Node(nodeUrl) };
}

export async function quoteFee(call: Uint8Array): Promise<bigint> {
  const { account, network, node } = ready();
  const ctx = await context(node, account, network);
  // Fees depend on size, so an empty signature gets the same quote.
  return node.fee(extrinsic(call, ctx, account.id, new Uint8Array(64)));
}

export async function send(ask: Ask): Promise<string> {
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
  // Written down first: if the reply is lost, the node may still have it.
  keepActivity(network, account, [entry, ...state.activity]);
  try {
    await node.submit(signed);
  } catch (error) {
    if (!/reach the node/.test(explain(error))) {
      keepActivity(
        network,
        account,
        state.activity.filter((e) => e.hash !== hash),
      );
      throw error;
    }
  }
  void refresh();
  return hash;
}
