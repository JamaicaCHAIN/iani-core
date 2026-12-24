// SCALE, the byte format the node uses:
// https://docs.polkadot.com/reference/parachains/data-encoding/

export const utf8 = (text: string) => new TextEncoder().encode(text);

export function join(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

export function toHex(bytes: Uint8Array): string {
  return '0x' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function fromHex(hex: string): Uint8Array {
  if (!/^0x([0-9a-f]{2})*$/i.test(hex)) throw new Error('The node sent something unreadable.');
  return Uint8Array.from(hex.slice(2).match(/../g) ?? [], (b) => parseInt(b, 16));
}

/** A whole number as `size` bytes, smallest first. */
export function uint(value: bigint | number, size: number): Uint8Array {
  let n = BigInt(value);
  if (n < 0n || n >> BigInt(size * 8) !== 0n) throw new RangeError(`${value} does not fit`);
  const out = new Uint8Array(size);
  for (let i = 0; i < size; i++, n >>= 8n) out[i] = Number(n & 0xffn);
  return out;
}

export const u8 = (n: number) => uint(n, 1);
export const u16 = (n: number) => uint(n, 2);
export const u32 = (n: number) => uint(n, 4);
export const u64 = (n: bigint | number) => uint(n, 8);
export const u128 = (n: bigint) => uint(n, 16);

export function compact(value: bigint | number): Uint8Array {
  const n = BigInt(value);
  if (n < 0n) throw new RangeError(`${value} does not fit`);
  if (n < 1n << 6n) return uint(n << 2n, 1);
  if (n < 1n << 14n) return uint((n << 2n) | 1n, 2);
  if (n < 1n << 30n) return uint((n << 2n) | 2n, 4);
  const size = Math.ceil(n.toString(16).length / 2);
  return join(uint(((size - 4) << 2) | 3, 1), uint(n, size));
}

export const bytes = (data: Uint8Array) => join(compact(data.length), data);

export class Reader {
  private at = 0;

  constructor(private readonly data: Uint8Array) {}

  take(size: number): Uint8Array {
    const end = this.at + size;
    if (end > this.data.length) throw new Error('The node sent an incomplete record.');
    const part = this.data.slice(this.at, end);
    this.at = end;
    return part;
  }

  private uint(size: number): bigint {
    return this.take(size).reduceRight((n, b) => (n << 8n) | BigInt(b), 0n);
  }

  u8 = () => Number(this.uint(1));
  u16 = () => Number(this.uint(2));
  u32 = () => Number(this.uint(4));
  u64 = () => this.uint(8);
  u128 = () => this.uint(16);
  id = () => this.take(32);

  compact = (): bigint => {
    const first = this.u8();
    const mode = first & 3;
    if (mode === 3) return this.uint((first >> 2) + 4);
    const rest = this.uint([0, 1, 3][mode]!);
    return ((rest << 8n) | BigInt(first)) >> 2n;
  };

  bytes = () => this.take(Number(this.compact()));

  list<T>(item: () => T): T[] {
    const out: T[] = [];
    for (let left = this.compact(); left > 0n; left--) out.push(item());
    return out;
  }
}
