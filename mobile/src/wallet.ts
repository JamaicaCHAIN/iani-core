// Connects the shared wallet to React.

import { useEffect, useState, useSyncExternalStore } from 'react';
import * as session from '@wallet/session';
import type { Account } from '@wallet/keys';
import type { Network, Snapshot } from '@wallet/chain/node';

export const useWallet = () => useSyncExternalStore(session.watch, session.get, session.get);

/** What every screen needs once the wallet is open and connected. */
export interface Live {
  account: Account;
  network: Network;
  snapshot: Snapshot;
}

export function useLive(): Live | null {
  const { account, network, snapshot } = useWallet();
  return account && network && snapshot ? { account, network, snapshot } : null;
}

/** Seconds since 1970, ticking once a second. */
export function useClock(): number {
  const read = () => Math.floor(Date.now() / 1000);
  const [now, setNow] = useState(read);
  useEffect(() => {
    const timer = setInterval(() => setNow(read()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
