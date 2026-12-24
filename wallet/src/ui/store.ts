import { useEffect, useState } from 'preact/hooks';
import { blake2b } from '@noble/hashes/blake2.js';
import { advance, settled, type Entry } from '../activity.ts';
import { calls, extrinsic, LIFETIME, signingPayload, type Context } from '../chain/calls.ts';
import { fromHex, toHex } from '../chain/codec.ts';
import { Node, type Network, type Snapshot } from '../chain/node.ts';
import type { Account, Vault } from '../keys.ts';

export interface Ask {
  /** What will happen, in plain words. */
  title: string;
  button: string;
  rows: [label: string, value: string][];
  note?: string;
  call: Uint8Array;
  /** JMC that leaves the account, not counting the fee. */
  cost: bigint;
  /** Page to open once it is sent. */
  next: (hash: string) => string;
}

export interface State {
  vault: Vault | null;
  account: Account | null;
  nodeUrl: string;
  network: Network | null;
  snapshot: Snapshot | null;
  problem: string | null;
  activity: Entry[];
  ask: Ask | null;
}

const VAULT = 'jamwallet.vault';
const NODE = 'jamwallet.node';
const DEFAULT_NODE = new URL('rpc', location.href.split('#')[0]).href;

function load<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

let state: State = {
  vault: load<Vault>(VAULT),
  account: null,
  nodeUrl: load<string>(NODE) ?? DEFAULT_NODE,
  network: null,
  snapshot: null,
  problem: null,
  activity: [],
  ask: null,
};
const watchers = new Set<(s: State) => void>();

export const get = () => state;

export function set(change: Partial<State>) {
  state = { ...state, ...change };
  for (const watcher of watchers) watcher(state);
}

export function useStore(): State {
  const [seen, setSeen] = useState(state);
  useEffect(() => {
    watchers.add(setSeen);
    setSeen(state);
    return () => void watchers.delete(setSeen);
  }, []);
  return seen;
}

export const explain = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong.';

// ---- keys

export function saveVault(vault: Vault, account: Account) {
  localStorage.setItem(VAULT, JSON.stringify(vault));
  // Ask the browser not to clear this under pressure. It may say no.
  void navigator.storage?.persist?.().catch(() => false);
  signIn(account, vault);
}

export function signIn(account: Account, vault = state.vault) {
  set({ vault, account, network: null, snapshot: null, activity: [], ask: null });
  void refresh();
}

export const signOut = () => set({ account: null, network: null, snapshot: null, ask: null });

export function forgetWallet() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('jamwallet.')) localStorage.removeItem(key);
  }
  set({ vault: null, nodeUrl: DEFAULT_NODE });
  signOut();
}

export function useNode(url: string) {
  const nodeUrl = url || DEFAULT_NODE;
  if (url) localStorage.setItem(NODE, JSON.stringify(url));
  else localStorage.removeItem(NODE);
  set({ nodeUrl, network: null, snapshot: null, problem: null, activity: [] });
  void refresh();
}

// ---- what the chain says

const activityKey = (network: Network, account: Account) =>
  `jamwallet.activity.${network.genesis.slice(2, 18)}.${account.address}`;

function keepActivity(network: Network, account: Account, activity: Entry[]) {
  const kept = activity.slice(0, 50);
  localStorage.setItem(activityKey(network, account), JSON.stringify(kept));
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
      set({ network, activity: load<Entry[]>(activityKey(network, account)) ?? [] });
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

export { calls, LIFETIME };
