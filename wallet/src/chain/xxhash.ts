// The node files its records under xxHash64 keys. This is a lookup hash, not a
// security one: https://github.com/Cyan4973/xxHash/blob/dev/doc/xxhash_spec.md

const P1 = 0x9e3779b185ebca87n;
const P2 = 0xc2b2ae3d27d4eb4fn;
const P3 = 0x165667b19e3779f9n;
const P4 = 0x85ebca77c2b2ae63n;
const P5 = 0x27d4eb2f165667c5n;

const u64 = (n: bigint) => BigInt.asUintN(64, n);
const rotl = (n: bigint, by: bigint) => u64(n << by) | (n >> (64n - by));
const round = (acc: bigint, lane: bigint) => u64(rotl(u64(acc + lane * P2), 31n) * P1);
const merge = (acc: bigint, lane: bigint) => u64((acc ^ round(0n, lane)) * P1 + P4);

export function xxh64(data: Uint8Array, seed: bigint): bigint {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let at = 0;
  let acc: bigint;
  if (data.length >= 32) {
    const lanes = [u64(seed + P1 + P2), u64(seed + P2), seed, u64(seed - P1)] as [
      bigint,
      bigint,
      bigint,
      bigint,
    ];
    for (; at + 32 <= data.length; at += 32) {
      for (let i = 0; i < 4; i++) {
        lanes[i] = round(lanes[i]!, view.getBigUint64(at + i * 8, true));
      }
    }
    const [a, b, c, d] = lanes;
    acc = u64(rotl(a, 1n) + rotl(b, 7n) + rotl(c, 12n) + rotl(d, 18n));
    for (const lane of lanes) acc = merge(acc, lane);
  } else {
    acc = u64(seed + P5);
  }
  acc = u64(acc + BigInt(data.length));
  for (; at + 8 <= data.length; at += 8) {
    acc = u64(rotl(acc ^ round(0n, view.getBigUint64(at, true)), 27n) * P1 + P4);
  }
  if (at + 4 <= data.length) {
    acc = u64(rotl(acc ^ u64(BigInt(view.getUint32(at, true)) * P1), 23n) * P2 + P3);
    at += 4;
  }
  for (; at < data.length; at++) {
    acc = u64(rotl(acc ^ u64(BigInt(data[at]!) * P5), 11n) * P1);
  }
  acc = u64((acc ^ (acc >> 33n)) * P2);
  acc = u64((acc ^ (acc >> 29n)) * P3);
  return acc ^ (acc >> 32n);
}
