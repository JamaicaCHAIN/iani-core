// Connects the wallet to this browser.

import { useEffect, useState } from 'preact/hooks';
import type { Vault, Account } from '../keys.ts';
import * as session from '../session.ts';

const ours = () => Object.keys(localStorage).filter((key) => key.startsWith('jamwallet.'));

session.begin(
  {
    get: (key) => localStorage.getItem(key),
    set: (key, value) => localStorage.setItem(key, value),
    remove: (key) => localStorage.removeItem(key),
    clear: () => ours().forEach((key) => localStorage.removeItem(key)),
  },
  new URL('rpc', location.href.split('#')[0]).href,
);

export function useStore(): session.State {
  const [seen, setSeen] = useState(session.get());
  useEffect(() => {
    setSeen(session.get());
    return session.watch(setSeen);
  }, []);
  return seen;
}

export function saveVault(vault: Vault, account: Account) {
  // Ask the browser not to clear this under pressure. It may say no.
  void navigator.storage?.persist?.().catch(() => false);
  session.saveVault(vault, account);
}

export const {
  explain,
  forgetWallet,
  get,
  quoteFee,
  redeem,
  refresh,
  send,
  set,
  showing,
  signIn,
  signOut,
  useNode,
} = session;
