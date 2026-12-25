// Compares this wallet's bytes with ones the runtime wrote
// (runtime/tests/wallet_encoding.rs).

import { blake2b } from '@noble/hashes/blake2.js';
import { describe, expect, test } from 'vitest';
import {
  calls,
  carried,
  extrinsic,
  orderMessage,
  REDEEM_FEE,
  RULES,
  signingPayload,
} from '../src/chain/calls.ts';
import { compact, fromHex, Reader, toHex } from '../src/chain/codec.ts';
import { outcome } from '../src/chain/events.ts';
import { keys, lockedPerUnit, readListing, readOrder } from '../src/chain/node.ts';
import { accountFrom, entropyOf, fromAddress } from '../src/keys.ts';
import expected from './encoding.json';

const account = accountFrom(entropyOf(expected.phrase)!);
const other = fromHex(expected.other);
const listing = {
  symbol: 'JERK',
  redeemsFor: 'One quarter jerk chicken',
  price: 200_000_001n,
  upfrontBps: 2_500,
  maxUnits: 40n,
  expiresAt: 9_000n,
};

test('the 12 words give the same account as the node', () => {
  expect(toHex(account.id)).toBe(expected.id);
  expect(account.address).toBe(expected.address);
  expect(fromAddress(expected.address)).toEqual(account.id);
});

describe('signed transactions', () => {
  const made: Record<string, Uint8Array> = {
    pay: calls.pay(other, 150_000_000n),
    payLots: calls.pay(other, 99_460_012_469_979_200n),
    list: calls.list(listing),
    listLong: calls.list({ ...listing, redeemsFor: 'é'.repeat(48) }),
    buy: calls.buy(3n, 2n),
    send: calls.send(3n, other, 1n),
    present: calls.present(3n, 1n),
    fulfil: calls.fulfil(300n),
    cancel: calls.cancel(300n),
    refund: calls.refund(3n, 1n),
  };

  test('every call is covered', () => {
    expect(expected.transactions.map((t) => t.name)).toEqual(Object.keys(made));
  });

  test.each(expected.transactions)('$name', ({ name, birth, nonce, extrinsic: bytes }) => {
    const call = made[name]!;
    const ctx = {
      spec: expected.spec,
      genesis: fromHex(expected.genesis),
      birthHash: fromHex(expected.birthHash),
      birth,
      nonce,
    };
    const payload = signingPayload(call, ctx, (data) => blake2b(data, { dkLen: 32 }));
    expect(toHex(extrinsic(call, ctx, account.id, account.sign(payload)))).toBe(bytes);
  });
});

test('a signed order, and the transaction that carries it', () => {
  const order = {
    goods: 3n,
    units: 2n,
    holder: account.id,
    seller: other,
    number: 0x0123_4567_89ab_cdefn,
    lastBlock: 1_010,
  };
  const message = orderMessage(fromHex(expected.genesis), order);
  expect(toHex(message)).toBe(expected.order.message);
  const transaction = carried(calls.redeem(order, account.sign(message)));
  expect(toHex(transaction)).toBe(expected.order.extrinsic);
  expect(REDEEM_FEE.toString()).toBe(expected.order.fee);
  expect(RULES.specs).toContain(expected.spec);
});

test('storage keys', () => {
  const made = {
    account: keys.account(account.id),
    events: keys.events(),
    rules: keys.rules(),
    window: keys.window(),
    nextGoods: keys.nextGoods(),
    goods3: keys.goods(3n),
    holding3: keys.holding(3n, account.id),
    orders: keys.orders(),
  };
  expect(Object.fromEntries(Object.entries(made).map(([k, v]) => [k, toHex(v)]))).toEqual(
    expected.storage,
  );
});

test('records', () => {
  const goods = readListing(3n, fromHex(expected.records.goods));
  expect(goods).toEqual({
    ...listing,
    id: 3n,
    seller: account.id,
    expiresAt: 9_000,
    sold: 5n,
    redeemed: 2n,
    refunded: 1n,
    escrow: 300_000_002n,
  });
  expect(lockedPerUnit(goods).toString()).toBe(expected.records.lockedPerUnit);
  expect(readOrder(8n, fromHex(expected.records.order))).toEqual({
    id: 8n,
    goods: 3n,
    holder: account.id,
    units: 2n,
    openedAt: 77,
  });
});

test('results are read from a block full of events', () => {
  const events = fromHex(expected.events);
  expect(outcome(events, 0)).toEqual({ fee: 1_000n, error: null });
  expect(outcome(events, 1)).toEqual({ fee: 2_000n, error: 'It sold out first.' });
  expect(outcome(events, 2).error).toMatch(/not enough IANI/);
  expect(outcome(events, 3).error).toMatch(/refused/);
  expect(outcome(events, 4)).toEqual({ fee: 5_000n, error: null });
  expect(() => outcome(events, 5)).toThrow();
});

test('compact numbers survive a round trip', () => {
  for (const n of [0n, 63n, 64n, 16_383n, 16_384n, 2n ** 30n - 1n, 2n ** 30n, 2n ** 64n, 2n ** 127n]) {
    expect(new Reader(compact(n)).compact()).toBe(n);
  }
});

test('names from strangers cannot hide or reorder text', () => {
  const data = fromHex(expected.records.goods);
  const text = new TextEncoder().encode('One quarter');
  const at = data.findIndex((_, i) => text.every((b, j) => data[i + j] === b));
  data.set([0xe2, 0x80, 0xae], at); // right-to-left override in place of "One"
  expect(readListing(0n, data).redeemsFor).toBe(' quarter jerk chicken');
});
