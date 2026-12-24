// The encrypted vault goes in the phone's own keystore, so it is locked twice:
// by the phone and by the password. Everything else is public chain data.

import * as SecureStore from 'expo-secure-store';
import Files from 'expo-sqlite/kv-store';
import * as fingerprint from './fingerprint';
import type { Storage } from '@wallet/session';

const VAULT = 'jamwallet.vault';
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export const storage: Storage = {
  get: (key) => (key === VAULT ? SecureStore.getItem(key, options) : Files.getItemSync(key)),
  set: (key, value) =>
    key === VAULT ? SecureStore.setItem(key, value, options) : Files.setItemSync(key, value),
  remove: (key) => {
    if (key === VAULT) void SecureStore.deleteItemAsync(key, options);
    else Files.removeItemSync(key);
  },
  clear: () => {
    void SecureStore.deleteItemAsync(VAULT, options);
    void fingerprint.turnOff();
    Files.clearSync();
  },
};
