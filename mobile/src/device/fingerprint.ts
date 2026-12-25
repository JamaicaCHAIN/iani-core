// Opens the wallet with a fingerprint or face. The phone keeps a second copy of
// the key in its own keystore and only gives it out after a match. Adding a new
// fingerprint destroys that copy, and the password still works.

import { base64 } from '@scure/base';
import * as SecureStore from 'expo-secure-store';
import Files from 'expo-sqlite/kv-store';

const KEY = 'lignum.fingerprint';
const ON = 'lignum.fingerprint.on';
const place = {
  // Items that need a match can't share a keystore entry with ones that don't.
  keychainService: 'lignum.fingerprint',
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

let asking = false;
/** Whether the phone's own prompt is up. Android counts it as leaving the app. */
export const isAsking = () => asking;

async function prompt<T>(work: () => Promise<T>): Promise<T> {
  asking = true;
  try {
    return await work();
  } catch {
    throw new Error('The fingerprint check was cancelled or did not match.');
  } finally {
    // The app gets the screen back a moment after the answer.
    setTimeout(() => (asking = false), 500);
  }
}

export const canUse = () => SecureStore.canUseBiometricAuthentication();
export const isOn = () => Files.getItemSync(ON) === 'yes' && canUse();

export async function turnOn(entropy: Uint8Array) {
  await prompt(() =>
    SecureStore.setItemAsync(KEY, base64.encode(entropy), {
      ...place,
      requireAuthentication: true,
      authenticationPrompt: 'Use your fingerprint for LIGNUM',
    }),
  );
  Files.setItemSync(ON, 'yes');
}

export async function turnOff() {
  Files.removeItemSync(ON);
  await SecureStore.deleteItemAsync(KEY, place);
}

/** The wallet's key, or null if the phone's fingerprints have changed. Throws
 *  if the person cancels or the match fails. */
export async function ask(reason: string): Promise<Uint8Array | null> {
  const key = await prompt(() =>
    SecureStore.getItemAsync(KEY, {
      ...place,
      requireAuthentication: true,
      authenticationPrompt: reason,
    }),
  );
  if (key) return base64.decode(key);
  await turnOff();
  return null;
}
