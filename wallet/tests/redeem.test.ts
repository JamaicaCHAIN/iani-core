import { expect, test } from 'vitest';
import { orderMessage } from '../src/chain/calls.ts';
import { fromHex } from '../src/chain/codec.ts';
import type { Listing } from '../src/chain/node.ts';
import { accountFrom } from '../src/keys.ts';
import { judge, read, write, type Link } from '../src/links.ts';

const [ann, cook, bob] = [1, 2, 3].map((n) => accountFrom(new Uint8Array(16).fill(n)));
const genesis = `0x${'07'.repeat(32)}`;
const listing = { id: 3n, seller: cook!.id, expiresAt: 500 } as Listing;

function signed(change: object = {}) {
  const order = { goods: 3n, units: 2n, holder: ann!.id, number: 2n ** 64n - 1n, lastBlock: 110 };
  const message = orderMessage(fromHex(genesis), { ...order, seller: cook!.id });
  const link: Link = {
    page: 'redeem',
    order: { ...order, ...change },
    signature: ann!.sign(message),
  };
  return link as Extract<Link, { page: 'redeem' }>;
}

test('a signed order survives being a code', () => {
  expect(read(write(signed()))).toEqual(signed());
  expect(read(`jamwallet://open${write(signed())}`)).toEqual(signed());
});

test('damaged codes are not orders', () => {
  const text = write(signed());
  const [, , goods, , number] = text.split('/');
  for (const bad of [
    text.replace(`/${goods}/`, '/x/'),
    text.replace(number!, `${2n ** 64n}`),
    text.replace('/110/', '/-1/'),
    text.replace(ann!.address, ann!.address.slice(1)),
    '#/redeem/3',
  ]) {
    expect(read(bad)).toBeNull();
  }
});

test('the seller only takes what the holder signed for them', () => {
  const verdict = (link = signed(), me = cook!.id, height = 100, chain = genesis) =>
    judge(link, listing, me, chain, height);
  expect(verdict()).toBe('good');
  expect(verdict(signed(), cook!.id, 109)).toBe('good');
  expect(verdict(signed(), cook!.id, 110)).toBe('over');
  expect(verdict(signed(), bob!.id)).toBe('other');
  expect(verdict(signed({ units: 3n }))).toBe('wrong');
  expect(verdict(signed({ holder: bob!.id }))).toBe('wrong');
  expect(verdict(signed({ lastBlock: 111 }))).toBe('wrong');
  expect(verdict(signed(), cook!.id, 100, `0x${'08'.repeat(32)}`)).toBe('wrong');
  expect(judge(signed(), undefined, cook!.id, genesis, 100)).toBe('unknown');
});
