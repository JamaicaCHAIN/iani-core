import { expect, test } from 'vitest';
import * as asks from '../src/asks.ts';
import { accountFrom } from '../src/keys.ts';
import { read, write } from '../src/links.ts';
import {
  distance,
  hostOf,
  howFar,
  readCard,
  readPromise,
  signCard,
  siteFrom,
  spotAt,
  writeCard,
  writePromise,
} from '../src/places.ts';

const seller = accountFrom(new Uint8Array(16).fill(7));
const shop = {
  name: "Kofi's Jerk é",
  kind: 'Food' as const,
  spot: { lat: 18.0123, lon: -76.7975 },
  site: 'https://kofi.example/menu',
};
const card = signCard(seller, shop, 1_798_000_000);

test('a place at the end of a listing is taken out of its words', () => {
  const whole = { redeemsFor: 'One quarter jerk chicken', spot: shop.spot, site: shop.site };
  const text = writePromise(whole);
  expect(text).toBe('One quarter jerk chicken geo:18.0123,-76.7975 https://kofi.example/menu');
  expect(readPromise(text)).toEqual(whole);
  expect(readPromise(writePromise({ ...whole, site: null }))).toEqual({ ...whole, site: null });
  expect(readPromise(writePromise({ ...whole, spot: null }))).toEqual({ ...whole, spot: null });
});

test.each([
  'One quarter jerk chicken',
  'geo:18.0123,-76.7975',
  'https://kofi.example',
  'Chicken geo:98.0000,-76.0000',
  'Chicken geo:18.0123,-76.7975 now',
  'Chicken http://kofi.example',
])('%s stays as written', (text) => {
  expect(readPromise(text)).toEqual({ redeemsFor: text, spot: null, site: null });
});

test('a place that rounds to a whole number survives', () => {
  const words = { redeemsFor: 'Apples', spot: spotAt(18.00001, -77)!, site: null };
  expect(readPromise(writePromise(words))).toEqual(words);
  expect(spotAt(NaN, 0)).toBeNull();
  expect(spotAt(91, 0)).toBeNull();
});

test('only plain https addresses are opened', () => {
  expect(hostOf('https://Kofi.example/menu?a=1')).toBe('kofi.example');
  for (const bad of [
    'http://kofi.example',
    'https://bank.example@evil.example',
    'https://localhost',
    'https://kofi.example\\@evil.example',
    'https://кофи.example',
    'javascript:alert(1)',
    'https://kofi.example/a b',
  ]) {
    expect(hostOf(bad)).toBeNull();
  }
  expect(siteFrom(' kofi.example ')).toBe('https://kofi.example');
  expect(siteFrom('http://kofi.example')).toBeNull();
  expect(siteFrom('jerk chicken')).toBeNull();
});

test('a shop card survives its code, and only its seller can write it', () => {
  expect(readCard(writeCard(card))).toEqual(card);
  const link = read(`jamwallet://open${write({ page: 'shop', card })}`);
  expect(link).toEqual({ page: 'shop', card });
  expect(readCard(writeCard({ ...card, name: 'Somebody else' }))).toBeNull();
  expect(readCard(writeCard({ ...card, seller: new Uint8Array(32) }))).toBeNull();
  expect(readCard('nonsense')).toBeNull();
});

test('a signed card that breaks the rules is refused', () => {
  const bad = (change: object) => readCard(writeCard(signCard(seller, { ...shop, ...change }, 1)));
  expect(bad({ name: 'x'.repeat(41) })).toBeNull();
  expect(bad({ name: 'two\nlines' })).toBeNull();
  expect(bad({ name: '\u202eflipped' })).toBeNull();
  expect(bad({ site: 'http://kofi.example' })).toBeNull();
  expect(bad({ site: null })).not.toBeNull();
});

test('distances read the way people say them', () => {
  const metres = distance(shop.spot, { lat: 18.0213, lon: -76.7975 });
  expect(metres).toBeGreaterThan(990);
  expect(metres).toBeLessThan(1010);
  expect([3, 148, 1000, 12_300].map(howFar)).toEqual(['10 m', '150 m', '1.0 km', '12 km']);
});

test('the seller is told a place is public before signing', () => {
  const listing = {
    symbol: 'JERK',
    redeemsFor: writePromise({ redeemsFor: 'Chicken', spot: shop.spot, site: shop.site }),
    price: 10n,
    upfrontBps: 0,
    maxUnits: 1n,
    expiresAt: 5n,
  };
  const ask = asks.list(listing, 5, 60);
  expect(ask.rows).toContainEqual(['Each one gets the buyer', 'Chicken']);
  expect(ask.rows).toContainEqual(['Collect at', '18.0123,-76.7975']);
  expect(ask.rows).toContainEqual(['Website', shop.site]);
  expect(ask.note).toContain('can never be erased');
  expect(asks.list({ ...listing, redeemsFor: 'Chicken' }, 5, 60).note).not.toContain('erased');
});
