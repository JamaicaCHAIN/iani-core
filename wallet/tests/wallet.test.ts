import { describe, expect, test } from 'vitest';
import { advance, CONFIRMATIONS, type Blocks, type Entry } from '../src/activity.ts';
import { formatIani, parseIani, parseUnits } from '../src/amount.ts';
import { accountFrom, entropyOf, fromAddress, lock, newPhrase, phraseOf, unlock } from '../src/keys.ts';
import { check, FRESH, prove, read, write } from '../src/links.ts';
import { nftIn, readNft, webLink } from '../src/solana.ts';

const make = () => accountFrom(entropyOf(newPhrase())!);
const NET = '0x' + '07'.repeat(32);

test('amounts are exact', () => {
  expect(parseIani('12')).toBe(1_200_000_000n);
  expect(parseIani('0.5')).toBe(50_000_000n);
  expect(parseIani('1.00000001')).toBe(100_000_001n);
  for (const bad of ['', '.', '.5', '1.', '-1', '+1', '1.000000001', '1e3', '1,5']) {
    expect(parseIani(bad), bad).toBeNull();
  }
  expect(formatIani(100_000_001n)).toBe('1.00000001 IANI');
  expect(formatIani(123_456_750_000_000n)).toBe('1,234,567.5 IANI');
  expect(formatIani(0n)).toBe('0 IANI');
  expect(parseUnits('0')).toBeNull();
  expect(parseUnits('1.5')).toBeNull();
  expect(parseUnits('12')).toBe(12n);
});

describe('keys', () => {
  test('a wallet opens with its password and nothing else', async () => {
    const entropy = entropyOf(newPhrase())!;
    const vault = await lock(entropy, 'correct horse');
    expect(JSON.stringify(vault)).not.toContain(phraseOf(entropy).split(' ')[0]);
    expect(await unlock(vault, 'correct horse')).toEqual(entropy);
    expect(await unlock(vault, 'correct horsf')).toBeNull();
    // Swapping the address shown before unlocking is noticed too.
    expect(await unlock({ ...vault, address: make().address }, 'correct horse')).toBeNull();
  });

  test('backup words are checked', () => {
    const phrase = newPhrase();
    expect(entropyOf(`  ${phrase.toUpperCase().replace(' ', '\n')} `)).toEqual(entropyOf(phrase));
    expect(entropyOf(phrase.split(' ').slice(1).join(' '))).toBeNull();
    expect(entropyOf('abandon '.repeat(12))).toBeNull();
  });

  test('an address with a typo is refused', () => {
    const { address, id } = make();
    expect(fromAddress(address)).toEqual(id);
    const swapped = address.slice(0, 9) + (address[9] === 'a' ? 'b' : 'a') + address.slice(10);
    expect(fromAddress(swapped)).toBeNull();
    expect(fromAddress('')).toBeNull();
  });
});

describe('codes', () => {
  const holder = make();

  test('an order code proves who placed the order', () => {
    const proof = prove(holder, NET, 5n, 1_000);
    expect(check(proof, holder.id, NET, 5n, 1_000 + FRESH)).toBe('good');
    expect(check(proof, holder.id, NET, 5n, 1_001 + FRESH)).toBe('old');
    expect(check(proof, holder.id, NET, 6n, 1_000)).toBe('wrong');
    expect(check(proof, holder.id, NET.replace('07', '08'), 5n, 1_000)).toBe('wrong');
    expect(check(proof, make().id, NET, 5n, 1_000)).toBe('wrong');
    expect(check({ ...proof, time: 1_050 }, holder.id, NET, 5n, 1_050)).toBe('wrong');
    expect(check(null, holder.id, NET, 5n, 1_000)).toBe('missing');
  });

  test('links survive a round trip through a QR code', () => {
    const base = 'https://wallet.example/app/';
    const proof = prove(holder, NET, 5n, 1_000);
    for (const link of [
      { page: 'goods', id: 12n },
      { page: 'pay', to: holder.address },
      { page: 'check', order: 5n, proof },
      { page: 'check', order: 5n, proof: null },
    ] as const) {
      expect(read(base + write(link))).toEqual(link);
    }
    expect(read(holder.address)).toEqual({ page: 'pay', to: holder.address });
  });

  test('anything else is refused', () => {
    for (const bad of [
      '',
      'https://example.com/',
      'https://example.com/#/settings',
      'javascript:alert(1)',
      '#/goods/-1',
      '#/goods/1e9',
      '#/pay/nobody',
    ]) {
      expect(read(bad), bad).toBeNull();
    }
    expect(read('#/check/5/1000/!!')).toEqual({ page: 'check', order: 5n, proof: null });
  });
});

describe('following a transaction', () => {
  const entry: Entry = {
    hash: '0x1',
    title: 'Buy',
    extrinsic: '0xaa',
    from: 10,
    searched: 9,
    state: 'pending',
  };
  /** A chain given as the transactions in each block, with named blocks. */
  const chain = (blocks: Record<number, { hash: string; tx?: string; error?: string }>): Blocks => ({
    hashAt: async (height) => blocks[height]?.hash ?? null,
    find: async (tx, hash) => {
      const block = Object.values(blocks).find((b) => b.hash === hash);
      return block?.tx === tx ? { fee: 7n, error: block.error ?? null } : null;
    },
  });
  const run = (from: number, to: number, name = 'a') =>
    Object.fromEntries(
      Array.from({ length: to - from + 1 }, (_, i) => [from + i, { hash: `${name}${from + i}` }]),
    );

  test('pending, included, then confirmed', async () => {
    let e = await advance(entry, 11, chain(run(10, 11)));
    expect(e.state).toBe('pending');
    const blocks = chain({ ...run(10, 30), 12: { hash: 'a12', tx: '0xaa' } });
    e = await advance(e, 12, blocks);
    expect(e).toMatchObject({ state: 'included', block: { height: 12, hash: 'a12' }, fee: '7' });
    e = await advance(e, 12 + CONFIRMATIONS - 2, blocks);
    expect(e.state).toBe('included');
    e = await advance(e, 12 + CONFIRMATIONS - 1, blocks);
    expect(e.state).toBe('confirmed');
  });

  test('a reorganisation sends it back to waiting, then it is found again', async () => {
    const before = chain({ ...run(10, 12), 12: { hash: 'a12', tx: '0xaa' } });
    let e = await advance(entry, 12, before);
    e = await advance(e, 13, chain({ ...run(10, 11), ...run(12, 13, 'b') }));
    expect(e).toMatchObject({ state: 'pending' });
    expect(e.block).toBeUndefined();
    const after = chain({ ...run(10, 11), ...run(12, 14, 'b'), 14: { hash: 'b14', tx: '0xaa' } });
    e = await advance(e, 14, after);
    expect(e.block).toEqual({ height: 14, hash: 'b14' });
  });

  test('finds it in a block that replaced one already searched', async () => {
    const e = await advance(entry, 12, chain(run(10, 12)));
    const swapped = chain({ ...run(10, 11), 11: { hash: 'b11', tx: '0xaa' }, ...run(12, 13, 'b') });
    expect((await advance(e, 13, swapped)).block?.height).toBe(11);
  });

  test('a refusal keeps its reason and fee', async () => {
    const e = await advance(entry, 10, chain({ 10: { hash: 'a10', tx: '0xaa', error: 'No.' } }));
    expect(e).toMatchObject({ state: 'included', error: 'No.', fee: '7' });
  });

  test('expires only after its lifetime has passed', async () => {
    const blocks = chain(run(10, 200));
    expect((await advance(entry, 80, blocks)).state).toBe('pending');
    expect((await advance(entry, 81, blocks)).state).toBe('expired');
  });
});

describe('Solana NFTs', () => {
  const id = 'CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d';
  const text = (t: string) => [t.length, 0, 0, 0, ...new TextEncoder().encode(t)];
  const owner = new Array<number>(32).fill(0);
  const account = (authority: number[]) =>
    Uint8Array.from([1, ...owner, ...authority, ...text('Goat #1'), ...text('https://a.b/1'), 0]);

  test('the address is found in a link', () => {
    expect(nftIn(id)).toBe(id);
    expect(nftIn(` https://solscan.io/token/${id}?cluster=mainnet#x `)).toBe(id);
    for (const bad of ['', 'https://solscan.io/', id.slice(0, 30), 'a'.repeat(44) + id]) {
      expect(nftIn(bad), bad).toBeNull();
    }
  });

  test('an account is read exactly, or not at all', () => {
    const nft = { id, name: 'Goat #1', owner: '1'.repeat(32), details: 'https://a.b/1' };
    expect(readNft(id, account([0]))).toEqual(nft);
    expect(readNft(id, account([2, ...owner]))).toEqual(nft);
    const whole = account([0]);
    for (let size = 0; size < whole.length - 1; size++) {
      expect(readNft(id, whole.slice(0, size)), `${size} bytes`).toBeNull();
    }
    expect(readNft(id, Uint8Array.from([5, ...whole.slice(1)]))).toBeNull();
  });

  test('only encrypted links are fetched', () => {
    expect(webLink('ipfs://abc/1.png')).toBe('https://ipfs.io/ipfs/abc/1.png');
    expect(webLink('https://a.b/1')).toBe('https://a.b/1');
    for (const bad of ['http://a.b/1', 'file:///etc/passwd', 'data:text/html,x', '']) {
      expect(webLink(bad), bad).toBeNull();
    }
  });
});
