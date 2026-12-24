// Stands in for @noble/hashes/scrypt.js on phones: same function, same result,
// run by OpenSSL instead of JavaScript.

import { scrypt } from 'react-native-quick-crypto';

interface Cost {
  N: number;
  r: number;
  p: number;
  dkLen: number;
}

export function scryptAsync(
  password: string,
  salt: Uint8Array,
  { N, r, p, dkLen }: Cost,
): Promise<Uint8Array> {
  return new Promise((done, fail) => {
    const maxmem = 256 * N * r;
    scrypt(password, salt, dkLen, { N, r, p, maxmem }, (error, key) => {
      if (error || !key) fail(error ?? new Error('The password could not be processed.'));
      else done(new Uint8Array(key));
    });
  });
}
