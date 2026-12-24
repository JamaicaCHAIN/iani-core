// The buyer's side: balance, tokens, paying, buying and presenting.

import { useEffect, useRef, useState } from 'preact/hooks';
import { formatJmc, parseJmc, parseUnits } from '../amount.ts';
import { CONFIRMATIONS, settled, type Entry } from '../activity.ts';
import { lockedPerUnit, type Listing, type Network, type Snapshot } from '../chain/node.ts';
import { fromAddress, type Account } from '../keys.ts';
import { prove, read } from '../links.ts';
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
import { calls, set, useStore } from './store.ts';

/** What every page needs once the wallet is open and connected. */
export interface Live {
  account: Account;
  network: Network;
  snapshot: Snapshot;
}

export const find = (snapshot: Snapshot, id: bigint) => snapshot.listings.find((l) => l.id === id);
const plural = (units: bigint, symbol: string) => `${units} ${symbol}`;

export function Home(live: Live) {
  const { snapshot, network, account } = live;
  const { activity } = useStore();
  const mine = snapshot.listings.filter((l) => snapshot.held.has(l.id));
  const orders = snapshot.orders.filter((o) => same(o.holder, account.id));
  return (
    <main>
      <section class="balance">
        <span class="label">Balance</span>
        <strong data-testid="balance">{formatJmc(snapshot.balance)}</strong>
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
              <button onClick={() => refund(listing, snapshot.held.get(listing.id)!)}>
                Take back locked JMC
              </button>
            )}
          </Ticket>
        ))}
      </section>

      <Activity entries={activity} height={snapshot.height} />
    </main>
  );
}

function refund(listing: Listing, units: bigint) {
  set({
    ask: {
      title: `Return ${plural(units, listing.symbol)}`,
      button: 'Take back my JMC',
      rows: [
        ['Return', `${plural(units, listing.symbol)} (listing ${listing.id})`],
        ['You get back', formatJmc(lockedPerUnit(listing) * units)],
      ],
      note: 'This listing expired, so the JMC locked behind it is yours to take back.',
      call: calls.refund(listing.id, units),
      cost: 0n,
      next: () => '#/',
    },
  });
}

const STATES: Record<Entry['state'], string> = {
  pending: 'Waiting for a miner',
  included: 'In a block',
  confirmed: 'Confirmed',
  expired: 'Never included, nothing was spent',
};

export function status(entry: Entry, height: number): string {
  if (entry.error) return `Refused: ${entry.error}`;
  if (entry.state === 'included' && entry.block) {
    return `In a block, ${Math.max(height - entry.block.height + 1, 1)} of ${CONFIRMATIONS} confirmations`;
  }
  return STATES[entry.state];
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
              {entry.fee && `. Fee ${formatJmc(BigInt(entry.fee))}`}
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
      <p>Show this to someone who is paying you JMC or giving you a token.</p>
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
  const amount = parseJmc(text);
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
      <Field label="Amount in JMC" hint={`You have ${formatJmc(snapshot.balance)}`} error={error}>
        <input inputMode="decimal" value={text} onInput={(e) => setText(e.currentTarget.value)} />
      </Field>
      <button
        disabled={!to || !amount || !!error}
        onClick={() =>
          set({
            ask: {
              title: `Pay ${formatJmc(amount!)}`,
              button: `Pay ${formatJmc(amount!)}`,
              rows: [
                ['Amount', formatJmc(amount!)],
                ['To', to!],
              ],
              note: 'Payments cannot be reversed.',
              call: calls.pay(fromAddress(to!)!, amount!),
              cost: amount!,
              next: () => '#/',
            },
          })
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

/** Everything this seller has ever sold, handed over and refunded. */
export function record(snapshot: Snapshot, seller: Uint8Array) {
  const theirs = snapshot.listings.filter((l) => same(l.seller, seller));
  const sum = (pick: (l: Listing) => bigint) => theirs.reduce((n, l) => n + pick(l), 0n);
  return {
    sold: sum((l) => l.sold),
    redeemed: sum((l) => l.redeemed),
    refunded: sum((l) => l.refunded),
  };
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
  const locked = units ? lockedPerUnit(listing) * units : 0n;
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
              set({
                ask: {
                  title: `Buy ${plural(units!, listing.symbol)}`,
                  button: `Pay ${formatJmc(cost!)}`,
                  rows: [
                    ['Buy', `${plural(units!, listing.symbol)} (listing ${listing.id})`],
                    ['Each one gets you', listing.redeemsFor],
                    ['Seller', who(listing.seller)],
                    ['You pay', formatJmc(cost!)],
                    ['Seller gets now', formatJmc(cost! - locked)],
                    ['Locked until handover', formatJmc(locked)],
                    ['Use it within', span(listing.expiresAt - snapshot.height + 1, network.spacing)],
                  ],
                  note: `If the seller never hands it over, you can take back ${formatJmc(locked)} after it expires. The rest is not refundable.`,
                  call: calls.buy(listing.id, units!),
                  cost: cost!,
                  next: () => '#/',
                },
              })
            }
          >
            {cost === null ? 'Buy' : `Buy for ${formatJmc(cost)}`}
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
          set({
            ask: {
              title: `Give ${plural(units!, listing.symbol)}`,
              button: 'Give it',
              rows: [
                ['Give', `${plural(units!, listing.symbol)} (listing ${listing.id})`],
                ['To', to!],
              ],
              note: 'They can use it, pass it on or refund it. You cannot take it back.',
              call: calls.send(listing.id, fromAddress(to!)!, units!),
              cost: 0n,
              next: () => '#/',
            },
          })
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
        collect the locked JMC.
      </p>
      {field}
      <button
        disabled={!units}
        onClick={() =>
          set({
            ask: {
              title: `Order ${plural(units!, listing.symbol)}`,
              button: "I'm at the counter",
              rows: [
                ['Present', `${plural(units!, listing.symbol)} (listing ${listing.id})`],
                ['You should receive', listing.redeemsFor],
                ['From', who(listing.seller)],
              ],
              note: `If the seller doesn't answer, you can take the order back after ${span(network.window, network.spacing)}.`,
              call: calls.present(listing.id, units!),
              cost: 0n,
              next: (hash) => `#/placing/${hash}/${listing.id}`,
            },
          })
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
            set({
              ask: {
                title: `Take back order ${order.id}`,
                button: 'Take it back',
                rows: [['Returns to you', plural(order.units, listing?.symbol ?? '')]],
                call: calls.cancel(order.id),
                cost: 0n,
                next: () => '#/',
              },
            })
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

