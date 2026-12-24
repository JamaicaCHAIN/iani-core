// Keys are made here, kept here and never sent anywhere.

import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { ed25519 } from '@noble/curves/ed25519.js';
import { blake2b } from '@noble/hashes/blake2.js';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { scryptAsync } from '@noble/hashes/scrypt.js';
import { sha512 } from '@noble/hashes/sha2.js';
import { randomBytes } from '@noble/hashes/utils.js';
import { base58, base64 } from '@scure/base';
import { entropyToMnemonic, generateMnemonic, mnemonicToEntropy } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { join, utf8 } from './chain/codec.ts';

/** Generic address prefix, as in the runtime. */
const PREFIX = 42;

const checksum = (body: Uint8Array) => blake2b(join(utf8('SS58PRE'), body)).slice(0, 2);

export function toAddress(id: Uint8Array): string {
  const body = join(Uint8Array.of(PREFIX), id);
  return base58.encode(join(body, checksum(body)));
}

/** The account an address names, or null if it has a typo in it. */
export function fromAddress(text: string): Uint8Array | null {
  let raw: Uint8Array;
  try {
    raw = base58.decode(text.trim());
  } catch {
    return null;
  }
  if (raw.length !== 35 || raw[0] !== PREFIX) return null;
  const body = raw.slice(0, 33);
  const sum = checksum(body);
  return raw[33] === sum[0] && raw[34] === sum[1] ? body.slice(1) : null;
}

export const newPhrase = () => generateMnemonic(wordlist, 128);

const tidy = (phrase: string) => phrase.trim().toLowerCase().split(/\s+/).join(' ');

/** Returns null if the words are not a valid backup. */
export function entropyOf(phrase: string): Uint8Array | null {
  try {
    return mnemonicToEntropy(tidy(phrase), wordlist);
  } catch {
    return null;
  }
}

export interface Account {
  id: Uint8Array;
  address: string;
  sign(message: Uint8Array): Uint8Array;
}

/**
 * The same key `jamaica-node key inspect --scheme ed25519` derives from the
 * phrase. The SDK stretches the phrase's entropy, not its text as BIP39 does.
 */
export function accountFrom(entropy: Uint8Array): Account {
  const seed = pbkdf2(sha512, entropy, utf8('mnemonic'), { c: 2048, dkLen: 64 }).slice(0, 32);
  const id = ed25519.getPublicKey(seed);
  return { id, address: toAddress(id), sign: (message) => ed25519.sign(message, seed) };
}

export function verify(signature: Uint8Array, message: Uint8Array, id: Uint8Array): boolean {
  try {
    return ed25519.verify(signature, message, id, { zip215: false });
  } catch {
    return false;
  }
}

/** The backup phrase, locked with a password. This is all that is stored. */
export interface Vault {
  version: 1;
  address: string;
  scrypt: { N: number; r: number; p: number };
  salt: string;
  nonce: string;
  box: string;
}

const SCRYPT = { N: 2 ** 16, r: 8, p: 1 };

const stretch = (password: string, salt: Uint8Array, cost: Vault['scrypt']) =>
  scryptAsync(password.normalize('NFKC'), salt, { ...cost, dkLen: 32 });

export async function lock(entropy: Uint8Array, password: string): Promise<Vault> {
  const { address } = accountFrom(entropy);
  const salt = randomBytes(16);
  const nonce = randomBytes(24);
  const key = await stretch(password, salt, SCRYPT);
  return {
    version: 1,
    address,
    scrypt: SCRYPT,
    salt: base64.encode(salt),
    nonce: base64.encode(nonce),
    box: base64.encode(xchacha20poly1305(key, nonce, utf8(address)).encrypt(entropy)),
  };
}

/** Returns null if the password is wrong. */
export async function unlock(vault: Vault, password: string): Promise<Uint8Array | null> {
  const key = await stretch(password, base64.decode(vault.salt), vault.scrypt);
  const cipher = xchacha20poly1305(key, base64.decode(vault.nonce), utf8(vault.address));
  try {
    return cipher.decrypt(base64.decode(vault.box));
  } catch {
    return null;
  }
}

export const phraseOf = (entropy: Uint8Array) => entropyToMnemonic(entropy, wordlist);
