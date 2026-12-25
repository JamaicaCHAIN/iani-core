import { describe, expect, test } from 'vitest';
import { promised, waiting, type Entry } from '../src/activity.ts';
import { look, NOTHING_SEEN, type Blocks, type Now } from '../src/arrivals.ts';
import { compact, join, u128, u32, u64, u8 } from '../src/chain/codec.ts';
import type { Listing } from '../src/chain/node.ts';
import { toAddress } from '../src/keys.ts';
import { ago } from '../src/words.ts';

const me = new Uint8Array(32).fill(1);
const ann = new Uint8Array(32).fill(2);
const escrow = new Uint8Array(32).fill(3);

const event = (tx: number, pallet: number, number: number, ...fields: Uint8Array[]) =>
  join(u8(0), u32(tx), u8(pallet), u8(number), ...fields, compact(0));
const all = (...events: Uint8Array[]) => join(compact(events.length), ...events);
const info = join(compact(1), compact(1), u8(0), u8(0));
const fee = (tx: number, who: Uint8Array) => event(tx, 3, 0, who, u128(9n), u128(0n));
const worked = (tx: number) => event(tx, 0, 0, info);
const failed = (tx: number) => event(tx, 0, 1, u8(2), info);
const transfer = (tx: number, from: Uint8Array, to: Uint8Array, amount: bigint) =>
  event(tx, 2, 2, from, to, u128(amount));

const quiet = all();
const chain = (blocks: Record<number, [hash: string, events?: Uint8Array]>): Blocks => ({
  hashAt: async (height) => blocks[height]?.[0] ?? null,
  events: async (hash) => Object.values(blocks).find((b) => b[0] === hash)?.[1] ?? quiet,
});
const now = (height: number): Now => ({
  height,
  time: 10_000,
  spacing: 120,
  me,
  listings: [{ id: 7n, seller: me } as Listing, { id: 8n, seller: ann } as Listing],
});
const from9 = { last: { height: 9, hash: 'a9' }, arrivals: [] };

describe('what arrives', () => {
  test('a new wallet starts from the newest block', async () => {
    const seen = await look(NOTHING_SEEN, now(9), chain({ 9: ['a9'] }));
    expect(seen).toEqual(from9);
  });

  test('money, a gift and a sale are told apart', async () => {
    const events = all(
      ...[transfer(0, ann, me, 5n), fee(0, ann), worked(0)],
      ...[event(1, 5, 2, u64(8), ann, me, u64(3)), fee(1, ann), worked(1)],
      ...[transfer(2, ann, me, 25n), transfer(2, ann, escrow, 75n)],
      ...[event(2, 5, 1, u64(7), ann, u64(2), u128(100n)), fee(2, ann), worked(2)],
    );
    const blocks = chain({ 9: ['a9'], 10: ['a10', events], 11: ['a11'] });
    const { last, arrivals } = await look(from9, now(11), blocks);
    expect(last).toEqual({ height: 11, hash: 'a11' });
    const block = { height: 10, hash: 'a10' };
    const rest = { from: toAddress(ann), block, at: 10_000 - 120 };
    expect(arrivals).toEqual([
      { key: 'a10-0', amount: '5', ...rest },
      { key: 'a10-1', amount: '0', goods: { id: '8', units: '3', sold: false }, ...rest },
      { key: 'a10-2', amount: '25', goods: { id: '7', units: '2', sold: true }, ...rest },
    ]);
    expect(JSON.parse(JSON.stringify(arrivals))).toEqual(arrivals);
  });

  test('a holder sees their signed order used, though nobody signed for it', async () => {
    const order = (holder: Uint8Array) =>
      event(0, 5, 7, u64(8), holder, ann, u64(1), u64(77), u128(90n), u128(10n));
    const at10 = (holder: Uint8Array) =>
      look(from9, now(10), chain({ 9: ['a9'], 10: ['a10', all(order(holder), worked(0))] }));
    const [used] = (await at10(me)).arrivals;
    expect(used?.goods).toEqual({ id: '8', units: '1', sold: false, used: '77' });
    expect(used?.from).toBe(toAddress(ann));
    expect((await at10(escrow)).arrivals).toEqual([]);
  });

  test('leaves out what this account did, what failed and what others did', async () => {
    const events = all(
      ...[transfer(0, escrow, me, 5n), fee(0, me), worked(0)],
      ...[transfer(1, ann, me, 5n), fee(1, ann), failed(1)],
      ...[transfer(2, ann, escrow, 5n), fee(2, ann), worked(2)],
      ...[event(3, 5, 1, u64(8), escrow, u64(2), u128(100n)), fee(3, escrow), worked(3)],
    );
    const blocks = chain({ 9: ['a9'], 10: ['a10', events] });
    expect((await look(from9, now(10), blocks)).arrivals).toEqual([]);
  });

  test('a replaced block takes its money away again', async () => {
    const paid = all(transfer(0, ann, me, 5n), fee(0, ann), worked(0));
    const before = chain({ 9: ['a9'], 10: ['a10', paid] });
    const seen = await look(from9, now(10), before);
    expect(seen.arrivals).toHaveLength(1);
    const others = Object.fromEntries([5, 6, 7, 8, 9].map((h) => [h, [`a${h}`] as [string]]));
    const swapped = chain({ ...others, 10: ['b10'], 11: ['b11', paid] });
    const after = await look(seen, now(11), swapped);
    expect(after.arrivals.map((a) => a.key)).toEqual(['b11-0']);
    expect(after.last?.hash).toBe('b11');
  });

  test('catches up a few blocks at a time and never reads the same one twice', async () => {
    const paid = all(transfer(0, ann, me, 5n), fee(0, ann), worked(0));
    const blocks = chain(
      Object.fromEntries(
        Array.from({ length: 60 }, (_, i) => [i + 9, [`a${i + 9}`, i === 30 ? paid : quiet]]),
      ),
    );
    let seen: Awaited<ReturnType<typeof look>> = from9;
    for (let i = 0; i < 6; i++) seen = await look(seen, now(68), blocks);
    expect(seen.last?.height).toBe(68);
    expect(seen.arrivals).toHaveLength(1);
  });
});

test('only transactions no block holds count as promised', () => {
  const entry = { state: 'pending', cost: '5' } as Entry;
  const list = [entry, entry, { ...entry, state: 'included' }, { ...entry, cost: undefined }];
  expect(promised(list as Entry[])).toBe(10n);
  expect(waiting({ ...entry, error: 'No.' })).toBe(false);
});

test('times are told roughly', () => {
  expect([0, 59, 60, 3_600, 90_000].map((s) => ago(1_000_000 - s, 1_000_000))).toEqual([
    'just now',
    'just now',
    '1 minute ago',
    '1 hour ago',
    '1 day ago',
  ]);
});
