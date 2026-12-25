import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { read } from '../links.ts';
import { Approve } from './approve.tsx';
import { CheckOrder, Counter, MyListing, NewListing, TakeOrder } from './counter.tsx';
import { Scan } from './scan.tsx';
import { Settings } from './settings.tsx';
import { Backup, Unlock, Welcome } from './start.tsx';
import { get, refresh, set, signOut, useStore } from './store.ts';
import './style.css';
import { Give, Goods, Home, MyCode, MyOrder, Pay, Placing, Receive, Shop, Use, type Live } from './wallet.tsx';

const POLL = 3_000;
const AUTO_LOCK = 5 * 60_000;

function useRoute(): string {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const changed = () => {
      set({ ask: null });
      setHash(location.hash);
      scrollTo(0, 0);
    };
    addEventListener('hashchange', changed);
    return () => removeEventListener('hashchange', changed);
  }, []);
  return hash;
}

/** Keeps the screen current while it is visible, and locks a phone left alone. */
function useUpkeep() {
  useEffect(() => {
    let touched = Date.now();
    const touch = () => (touched = Date.now());
    const tick = () => {
      if (get().account && Date.now() - touched > AUTO_LOCK) signOut();
      if (!document.hidden) void refresh();
    };
    const timer = setInterval(tick, POLL);
    addEventListener('pointerdown', touch);
    addEventListener('keydown', touch);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      removeEventListener('pointerdown', touch);
      removeEventListener('keydown', touch);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
}

function Screen(props: { hash: string; live: Live }) {
  const { hash, live } = props;
  const [, page = '', first = '', second = ''] = hash.split('/');
  const link = read(hash);
  // `key` starts a page afresh when it is about something else.
  if (link?.page === 'goods') return <Goods {...live} id={link.id} key={hash} />;
  if (link?.page === 'pay') return <Pay {...live} to={link.to} key={hash} />;
  if (link?.page === 'check') {
    return <CheckOrder {...live} id={link.order} proof={link.proof} key={hash} />;
  }
  if (link?.page === 'redeem') return <TakeOrder {...live} link={link} key={hash} />;
  if (page === 'placing' && /^\d+$/.test(second)) {
    return <Placing {...live} hash={first} goods={BigInt(second)} />;
  }
  if (/^\d{1,20}$/.test(first)) {
    const id = BigInt(first);
    if (page === 'give') return <Give {...live} id={id} key={hash} />;
    if (page === 'use') return <Use {...live} id={id} key={hash} />;
    if (page === 'order') return <MyOrder {...live} id={id} key={hash} />;
    if (page === 'code') return <MyCode {...live} number={first} key={hash} />;
    if (page === 'mine') return <MyListing {...live} id={id} key={hash} />;
  }
  switch (page) {
    case 'pay':
      return <Pay {...live} />;
    case 'receive':
      return <Receive {...live} />;
    case 'shop':
      return <Shop {...live} />;
    case 'counter':
      return <Counter {...live} />;
    case 'list':
      return <NewListing {...live} />;
    default:
      return <Home {...live} />;
  }
}

const TABS = [
  ['#/', 'Wallet'],
  ['#/shop', 'Shop'],
  ['#/counter', 'Counter'],
  ['#/settings', 'Settings'],
] as const;

function App() {
  const { vault, account, network, snapshot, problem, ask } = useStore();
  const hash = useRoute();
  useUpkeep();
  if (!vault) return <Welcome />;
  if (!account) return <Unlock />;

  const page = hash.split('/')[1] ?? '';
  const live = network && snapshot ? { account, network, snapshot } : null;
  return (
    <>
      {problem && (
        <p class="banner" role="alert">
          {problem} {live && 'What you see may be out of date.'}
        </p>
      )}
      {page === 'settings' ? (
        <Settings />
      ) : page === 'backup' ? (
        <Backup />
      ) : page === 'scan' ? (
        <Scan />
      ) : live ? (
        <Screen hash={hash} live={live} />
      ) : (
        <main>
          <p class="waiting" role="status">
            {problem ? 'Trying again…' : 'Reading the chain…'}
          </p>
        </main>
      )}
      <nav class="tabs">
        {TABS.map(([href, label]) => (
          <a href={href} key={href} aria-current={href === `#/${page}` ? 'page' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      {ask && <Approve ask={ask} />}
    </>
  );
}

render(<App />, document.getElementById('app')!);
