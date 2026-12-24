// The buyer's side: balance, tokens, paying, buying and presenting.

import { useEffect, useRef, useState } from 'preact/hooks';
import { formatBoth, formatIani, parseIani, parseUnits } from '../amount.ts';
import { settled, type Entry } from '../activity.ts';
import * as asks from '../asks.ts';
import type { Network, Snapshot } from '../chain/node.ts';
import type { Account } from '../keys.ts';
import { prove, read } from '../links.ts';
import { find, plural, record, status } from '../words.ts';
import {
  Copy,
  Field,
  Page,
  QrCode,
  same,
  span,
  Ticket,
  useClock,
  who,
} from './parts.tsx';
import { set, useStore } from './store.ts';

/** What every page needs once the wallet is open and connected. */
export interface Live {
  account: Account;
  network: Network;
  snapshot: Snapshot;
}

export function Home(live: Live) {
  const { snapshot, network, account } = live;
  const { activity } = useStore();
  const mine = snapshot.listings.filter((l) => snapshot.held.has(l.id));
  const orders = snapshot.orders.filter((o) => same(o.holder, account.id));
  return (
    <main>
      <section class="balance">
        <span class="label">Balance</span>
        <strong data-testid="balance">{formatIani(snapshot.balance)}</strong>
        <nav>
          <a class="button" href="#/scan">
            Scan
          </a>
          <a class="button" href="#/pay">
            Pay
          </a>
          <a class="button" href="#/receive">
            Receive
          </a>
        </nav>
      </section>

      {orders.length > 0 && (
        <section>
          <h2>Waiting at the counter</h2>
          {orders.map((order) => {
            const listing = find(snapshot, order.goods);
            return (
              <a class="row strong" href={`#/order/${order.id}`} key={order.id}>
                <span>
                  Order {order.id.toString()}: {plural(order.units, listing?.symbol ?? '')}
                </span>
                <span>Show code ›</span>
              </a>
            );
          })}
        </section>
      )}

      <section>
        <h2>My tokens</h2>
        {mine.length === 0 && (
          <p class="quiet">
            Nothing yet. <a href="#/shop">See what's for sale</a> or scan a seller's code.
          </p>
        )}
        {mine.map((listing) => (
          <Ticket
            key={listing.id}
            listing={listing}
            units={snapshot.held.get(listing.id)}
            height={snapshot.height}
            spacing={network.spacing}
          >
            {listing.expiresAt >= snapshot.height ? (
              <>
                <a class="button" href={`#/use/${listing.id}`}>
                  Use at the counter
                </a>
                <a class="button second" href={`#/give/${listing.id}`}>
                  Give
                </a>
              </>
            ) : (
              <button onClick={() => set({ ask: asks.refund(listing, snapshot.held.get(listing.id)!) })}>
                Take back locked IANI
              </button>
            )}
          </Ticket>
        ))}
      </section>

      <Activity entries={activity} height={snapshot.height} />
    </main>
  );
}

export function Activity(props: { entries: Entry[]; height: number }) {
  if (props.entries.length === 0) return null;
  return (
    <section>
      <h2>Activity</h2>
      <ul class="activity">
        {props.entries.map((entry) => (
          <li key={entry.hash} class={entry.error || entry.state === 'expired' ? 'bad' : entry.state}>
            <span>{entry.title}</span>
            <small>
              {status(entry, props.height)}
              {entry.fee && `. Fee ${formatIani(BigInt(entry.fee))}`}
            </small>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Receive({ account }: Live) {
  return (
    <Page title="Receive" back="#/">
      <p>Show this to someone who is paying you IANI or giving you a token.</p>
      <QrCode link={{ page: 'pay', to: account.address }} label="Your address as a QR code" />
      <p class="address" data-testid="address">
        {account.address}
      </p>
      <Copy text={account.address} label="Copy address" />
    </Page>
  );
}

function useAddress(start = '') {
  const [text, setText] = useState(start);
  // People paste whole links too.
  const link = read(text);
  const to = link?.page === 'pay' ? link.to : null;
  const error = text && !to ? 'That is not a complete address. Check for a typo.' : null;
  const field = (
    <Field label="To" hint="Paste an address, or scan their code" error={error}>
      <input
        value={text}
        autocapitalize="none"
        autocomplete="off"
        spellcheck={false}
        onInput={(e) => setText(e.currentTarget.value)}
      />
    </Field>
  );
  return { to, field };
}

export function Pay(props: Live & { to?: string }) {
  const { snapshot } = props;
  const { to, field } = useAddress(props.to);
  const [text, setText] = useState('');
  const amount = parseIani(text);
  const error = !text
    ? null
    : amount === null
      ? 'Write an amount like 12 or 0.5, with up to 8 decimals.'
      : amount >= snapshot.balance
        ? 'That is more than you can send.'
        : null;
  return (
    <Page title="Pay" back="#/">
      {field}
      <Field
        label="Amount in IANI"
        hint={amount ? `That is ${formatBoth(amount)}` : `You have ${formatBoth(snapshot.balance)}`}
        error={error}
      >
        <input inputMode="decimal" value={text} onInput={(e) => setText(e.currentTarget.value)} />
      </Field>
      <button
        disabled={!to || !amount || !!error}
        onClick={() =>
          set({ ask: asks.pay(to!, amount!) })
        }
      >
        Review
      </button>
    </Page>
  );
}

function useUnits(max: bigint, label: string) {
  const [text, setText] = useState('1');
  const units = parseUnits(text);
  const error = units === null ? 'Choose at least 1.' : units > max ? `The most is ${max}.` : null;
  const field = (
    <Field label={label} error={error}>
      <input inputMode="numeric" value={text} onInput={(e) => setText(e.currentTarget.value)} />
    </Field>
  );
  return { units: error ? null : units, field };
}

export function Shop({ snapshot, network }: Live) {
  const open = snapshot.listings
    .filter((l) => l.expiresAt >= snapshot.height && l.sold < l.maxUnits)
    .reverse();
  return (
    <Page title="For sale">
      {open.length === 0 && <p class="quiet">Nobody is selling anything right now.</p>}
      {open.map((listing) => (
        <Ticket
          key={listing.id}
          listing={listing}
          height={snapshot.height}
          spacing={network.spacing}
          href={`#/goods/${listing.id}`}
        />
      ))}
    </Page>
  );
}

export function Record(props: { snapshot: Snapshot; seller: Uint8Array }) {
  const r = record(props.snapshot, props.seller);
  return (
    <dl class="record">
      <div>
        <dd>{r.sold.toString()}</dd>
        <dt>sold</dt>
      </div>
      <div>
        <dd>{r.redeemed.toString()}</dd>
        <dt>handed over</dt>
      </div>
      <div>
        <dd>{r.refunded.toString()}</dd>
        <dt>refunded</dt>
      </div>
    </dl>
  );
}

const Missing = (props: { what: string }) => (
  <Page title="Not found" back="#/">
    <p>{props.what}</p>
  </Page>
);

export function Goods(props: Live & { id: bigint }) {
  const { snapshot, network } = props;
  const listing = find(snapshot, props.id);
  const left = listing ? listing.maxUnits - listing.sold : 0n;
  const { units, field } = useUnits(left, 'How many');
  if (!listing) return <Missing what="There is no listing with that number on this network." />;
  const open = listing.expiresAt >= snapshot.height && left > 0n;
  const cost = units ? listing.price * units : null;
  return (
    <Page title={listing.symbol} back="#/shop">
      <Ticket listing={listing} height={snapshot.height} spacing={network.spacing} />
      <p>
        <strong>{left.toString()}</strong> of {listing.maxUnits.toString()} left.
      </p>
      <h2>This seller so far</h2>
      <Record snapshot={snapshot} seller={listing.seller} />
      <p class="quiet">
        Anyone can use the name {listing.symbol}. Make sure the seller is <code>{who(listing.seller)}</code>
        .
      </p>
      {open ? (
        <>
          {field}
          <button
            disabled={cost === null}
            onClick={() =>
              set({ ask: asks.buy(listing, units!, snapshot.height, network) })
            }
          >
            {cost === null ? 'Buy' : `Buy for ${formatIani(cost)}`}
          </button>
        </>
      ) : (
        <p class="notice">{left > 0n ? 'This listing has expired.' : 'Sold out.'}</p>
      )}
    </Page>
  );
}

export function Give(props: Live & { id: bigint }) {
  const { snapshot, network } = props;
  const listing = find(snapshot, props.id);
  const held = snapshot.held.get(props.id) ?? 0n;
  const { to, field: address } = useAddress();
  const { units, field } = useUnits(held, `How many of your ${held}`);
  if (!listing || held === 0n) return <Missing what="You don't hold any of these." />;
  return (
    <Page title={`Give ${listing.symbol}`} back="#/">
      <Ticket
        listing={listing}
        units={held}
        height={snapshot.height}
        spacing={network.spacing}
      />
      {address}
      {field}
      <button
        disabled={!to || !units}
        onClick={() =>
          set({ ask: asks.give(listing, to!, units!) })
        }
      >
        Review
      </button>
    </Page>
  );
}

export function Use(props: Live & { id: bigint }) {
  const { snapshot, network } = props;
  const listing = find(snapshot, props.id);
  const held = snapshot.held.get(props.id) ?? 0n;
  const { units, field } = useUnits(held, `How many of your ${held}`);
  if (!listing || held === 0n) return <Missing what="You don't hold any of these." />;
  return (
    <Page title={`Use ${listing.symbol}`} back="#/">
      <Ticket
        listing={listing}
        units={held}
        height={snapshot.height}
        spacing={network.spacing}
      />
      <p class="notice">
        <strong>Only do this at the counter.</strong> Once you place the order, the seller can
        collect the locked IANI.
      </p>
      {field}
      <button
        disabled={!units}
        onClick={() =>
          set({ ask: asks.present(listing, units!, network) })
        }
      >
        Place the order
      </button>
    </Page>
  );
}

/** Between signing an order and it getting a number from the chain. */
export function Placing(props: Live & { hash: string; goods: bigint }) {
  const { snapshot, account } = props;
  const entry = useStore().activity.find((e) => e.hash === props.hash);
  const order = snapshot.orders.findLast(
    (o) =>
      same(o.holder, account.id) &&
      o.goods === props.goods &&
      entry?.block?.height === o.openedAt,
  );
  useEffect(() => {
    // Replaced, so Back doesn't return to this waiting page.
    if (order) location.replace(`#/order/${order.id}`);
  }, [order?.id]);
  const over = !entry || entry.error || settled(entry);
  return (
    <Page title="Placing your order" back="#/">
      {over ? (
        <p class="notice">{entry ? status(entry, snapshot.height) : 'This order is not in your activity.'}</p>
      ) : (
        <p class="waiting" role="status">
          Waiting for a miner to include it. Your code appears here by itself.
        </p>
      )}
    </Page>
  );
}

const RENEW = 30;

export function MyOrder(props: Live & { id: bigint }) {
  const { snapshot, network, account } = props;
  const now = useClock();
  const order = snapshot.orders.find((o) => o.id === props.id && same(o.holder, account.id));
  // Remembered so the page can say how the order ended.
  const seen = useRef<{ goods: bigint; held: bigint } | null>(null);
  if (order) seen.current = { goods: order.goods, held: snapshot.held.get(order.goods) ?? 0n };

  if (!order) {
    const was = seen.current;
    const listing = was && find(snapshot, was.goods);
    const returned = was && (snapshot.held.get(was.goods) ?? 0n) > was.held;
    return (
      <Page title={`Order ${props.id}`} back="#/">
        {!was ? (
          <p class="notice">This order is closed.</p>
        ) : returned ? (
          <p class="notice">The order was called off. Your token is back in your wallet.</p>
        ) : (
          <div class="done" role="status">
            <strong>Handed over</strong>
            <p>{listing?.redeemsFor}. Enjoy it.</p>
          </div>
        )}
        <a class="button" href="#/">
          Back to my wallet
        </a>
      </Page>
    );
  }

  const listing = find(snapshot, order.goods);
  // A new code twice a minute, so a photo of the screen is soon useless.
  const time = now - (now % RENEW);
  const wait = order.openedAt + network.window - snapshot.height;
  return (
    <Page title={`Order ${order.id}`} back="#/">
      <p class="big">
        {plural(order.units, listing?.symbol ?? '')}
        <span>{listing?.redeemsFor}</span>
      </p>
      <OrderCode account={account} genesis={network.genesis} order={order.id} time={time} />
      <p>Let the seller scan this. Wait for the food before they confirm.</p>
      {wait > 0 ? (
        <p class="quiet">
          No answer? You can take the order back in {span(wait, network.spacing)}.
        </p>
      ) : (
        <button
          class="second"
          onClick={() =>
            set({ ask: asks.takeBack(order, listing?.symbol ?? '') })
          }
        >
          Take the order back
        </button>
      )}
    </Page>
  );
}

function OrderCode(props: { account: Account; genesis: string; order: bigint; time: number }) {
  const { account, genesis, order, time } = props;
  const [link, setLink] = useState(() => sign());
  function sign() {
    return { page: 'check' as const, order, proof: prove(account, genesis, order, time) };
  }
  useEffect(() => setLink(sign()), [account, genesis, order, time]);
  return <QrCode link={link} label={`Code for order ${order}`} />;
}

