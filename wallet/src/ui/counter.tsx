// The seller's side: list something, see orders come in, confirm a handover.

import { useState } from 'preact/hooks';
import { formatJmc, parseJmc, parseUnits } from '../amount.ts';
import { utf8 } from '../chain/codec.ts';
import { lockedPerUnit, type Order } from '../chain/node.ts';
import { check, type Proof } from '../links.ts';
import { Field, Page, QrCode, same, span, Ticket, useClock, who } from './parts.tsx';
import { calls, set, useStore } from './store.ts';
import { Activity, find, Record, type Live } from './wallet.tsx';

export function Counter({ snapshot, network, account }: Live) {
  const { activity } = useStore();
  const mine = snapshot.listings.filter((l) => same(l.seller, account.id)).reverse();
  const numbers = new Set(mine.map((l) => l.id));
  const waiting = snapshot.orders.filter((o) => numbers.has(o.goods));
  return (
    <Page title="Counter">
      <a class="button wide" href="#/scan">
        Scan a customer's code
      </a>
      <section>
        <h2>Orders waiting</h2>
        {waiting.length === 0 && <p class="quiet">None right now. New ones show up here.</p>}
        {waiting.map((order) => {
          const listing = find(snapshot, order.goods)!;
          return (
            <a class="row strong" href={`#/check/${order.id}`} key={order.id}>
              <span>
                Order {order.id.toString()}: {order.units.toString()} {listing.symbol}
              </span>
              <span>Open ›</span>
            </a>
          );
        })}
      </section>
      <section>
        <h2>What I sell</h2>
        {mine.length > 0 && <Record snapshot={snapshot} seller={account.id} />}
        <a class="button second wide" href="#/list">
          List something new
        </a>
        {mine.map((listing) => (
          <Ticket
            key={listing.id}
            listing={listing}
            height={snapshot.height}
            spacing={network.spacing}
            href={`#/mine/${listing.id}`}
          />
        ))}
      </section>
      <Activity entries={activity} height={snapshot.height} />
    </Page>
  );
}

export function MyListing(props: Live & { id: bigint }) {
  const { snapshot, network } = props;
  const listing = find(snapshot, props.id);
  if (!listing) return <Page title="Not found" back="#/counter">{null}</Page>;
  const left = listing.maxUnits - listing.sold;
  const outstanding = listing.sold - listing.redeemed - listing.refunded;
  return (
    <Page title={listing.symbol} back="#/counter">
      <p>Customers scan this to buy. Print it or keep it on the counter.</p>
      <QrCode link={{ page: 'goods', id: listing.id }} label={`Code to buy ${listing.symbol}`} />
      <Ticket listing={listing} height={snapshot.height} spacing={network.spacing} />
      <dl class="facts">
        <dt>Sold</dt>
        <dd>
          {listing.sold.toString()} of {listing.maxUnits.toString()}
        </dd>
        <dt>Handed over</dt>
        <dd>{listing.redeemed.toString()}</dd>
        <dt>Refunded</dt>
        <dd>{listing.refunded.toString()}</dd>
        <dt>Still owed to customers</dt>
        <dd>{outstanding.toString()}</dd>
        <dt>Locked, yours on handover</dt>
        <dd>{formatJmc(listing.escrow)}</dd>
        <dt>Left to sell</dt>
        <dd>{left.toString()}</dd>
      </dl>
    </Page>
  );
}

const HOUR = 3600;
const LENGTHS: [label: string, seconds: number][] = [
  ['6 hours', 6 * HOUR],
  ['1 day', 24 * HOUR],
  ['3 days', 72 * HOUR],
  ['1 week', 168 * HOUR],
];
// Limits from crates/rules/src/goods.rs.
const MAX_SYMBOL = 12;
const MAX_TEXT = 96;
const MAX_LIFETIME = 525_600;

export function NewListing({ snapshot, network }: Live) {
  const [symbol, setSymbol] = useState('');
  const [text, setText] = useState('');
  const [price, setPrice] = useState('');
  const [units, setUnits] = useState('10');
  const [upfront, setUpfront] = useState(25);
  const [length, setLength] = useState(24 * HOUR);

  const errors = {
    symbol:
      symbol === 'JMC'
        ? 'JMC is the coin. Choose another name.'
        : symbol && !/^[A-Z0-9]+$/.test(symbol)
          ? 'Use letters and digits only.'
          : null,
    text:
      utf8(text.trim()).length > MAX_TEXT ? `Shorten it to ${MAX_TEXT} characters or fewer.` : null,
    price: price && !parseJmc(price) ? 'Write an amount like 2 or 0.5.' : null,
    units: units && !parseUnits(units) ? 'Write a whole number.' : null,
  };
  const ready =
    symbol && text.trim() && parseJmc(price) && parseUnits(units) && !Object.values(errors).some(Boolean);

  const review = () => {
    const blocks = Math.min(Math.ceil(length / network.spacing), MAX_LIFETIME);
    const listing = {
      symbol,
      redeemsFor: text.trim(),
      price: parseJmc(price)!,
      upfrontBps: upfront * 100,
      maxUnits: parseUnits(units)!,
      expiresAt: BigInt(snapshot.height + blocks),
    };
    const locked = lockedPerUnit(listing);
    set({
      ask: {
        title: `List ${symbol}`,
        button: 'Put it on sale',
        rows: [
          ['Sell', `${units} ${symbol}`],
          ['Each one gets the buyer', listing.redeemsFor],
          ['Price each', formatJmc(listing.price)],
          ['You get at sale', formatJmc(listing.price - locked)],
          ['You get on handover', formatJmc(locked)],
          ['Open for', span(blocks, network.spacing)],
        ],
        note: 'The price and the promise can never be changed. JMC can rise or fall, and you still owe whatever you have sold.',
        call: calls.list(listing),
        cost: 0n,
        next: () => '#/counter',
      },
    });
  };

  return (
    <Page title="New listing" back="#/counter">
      <Field label="Short name" hint="Like JERK or APPLE" error={errors.symbol}>
        <input
          value={symbol}
          maxLength={MAX_SYMBOL}
          autocomplete="off"
          onInput={(e) => setSymbol(e.currentTarget.value.toUpperCase())}
        />
      </Field>
      <Field label="What one gets you" hint="Exactly what they receive, such as one quarter jerk chicken" error={errors.text}>
        <input value={text} onInput={(e) => setText(e.currentTarget.value)} />
      </Field>
      <div class="pair">
        <Field label="Price in JMC" error={errors.price}>
          <input inputMode="decimal" value={price} onInput={(e) => setPrice(e.currentTarget.value)} />
        </Field>
        <Field label="How many" error={errors.units}>
          <input inputMode="numeric" value={units} onInput={(e) => setUnits(e.currentTarget.value)} />
        </Field>
      </div>
      <Field
        label={`Paid to you at sale: ${upfront}%`}
        hint={`The other ${100 - upfront}% is locked until you hand over the goods.`}
      >
        <input
          type="range"
          min={0}
          max={50}
          step={5}
          value={upfront}
          onInput={(e) => setUpfront(Number(e.currentTarget.value))}
        />
      </Field>
      <Field label="Open for" hint="Shorter is safer for you, because the price of JMC moves.">
        <select value={length} onChange={(e) => setLength(Number(e.currentTarget.value))}>
          {LENGTHS.map(([label, seconds]) => (
            <option value={seconds} key={seconds}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <button disabled={!ready} onClick={review}>
        Review
      </button>
    </Page>
  );
}

const VERDICTS = {
  good: ['good', 'This is the right customer.', 'Their phone holds the key that placed this order.'],
  old: ['warn', 'This code is too old.', 'Ask them to show the live code on their own phone.'],
  wrong: ['bad', 'Do not hand anything over.', 'This code was not made by whoever placed the order.'],
  missing: ['warn', 'Customer not checked.', 'Order numbers are public. Scan the code on their phone.'],
} as const;

/** What the seller sees after scanning a customer's code. */
export function CheckOrder(props: Live & { id: bigint; proof: Proof | null }) {
  const { snapshot, network, account } = props;
  const now = useClock();
  const [arrived] = useState(now);
  const order = snapshot.orders.find((o) => o.id === props.id);
  const listing = order && find(snapshot, order.goods);

  if (!order || !listing) {
    return (
      <Page title={`Order ${props.id}`} back="#/counter">
        <p class="notice">
          This order is not open. It was already handed over or called off, or your node has not
          seen it yet.
        </p>
      </Page>
    );
  }
  if (!same(listing.seller, account.id)) {
    return (
      <Page title={`Order ${props.id}`} back="#/">
        <p class="notice">This order is for another seller.</p>
      </Page>
    );
  }

  // Judged by when it was scanned, so it doesn't go stale while food is plated.
  const verdict = check(props.proof, order.holder, network.genesis, order.id, arrived);
  const [tone, headline, detail] = VERDICTS[verdict];
  const depth = snapshot.height - order.openedAt + 1;
  return (
    <Page title={`Order ${order.id}`} back="#/counter">
      <div class={`verdict ${tone}`} role="status">
        <strong>{headline}</strong>
        <p>{detail}</p>
      </div>
      <p class="big">
        {order.units.toString()} {listing.symbol}
        <span>{listing.redeemsFor}</span>
      </p>
      <dl class="facts">
        <dt>Customer</dt>
        <dd>
          <code>{who(order.holder)}</code>
        </dd>
        <dt>You will receive</dt>
        <dd>{formatJmc(lockedPerUnit(listing) * order.units)}</dd>
        <dt>Confirmations</dt>
        <dd>{Math.max(depth, 1)}</dd>
      </dl>
      {verdict !== 'good' && (
        <a class="button wide" href="#/scan">
          Scan their code
        </a>
      )}
      {verdict !== 'wrong' && (
        <button
          class={verdict === 'good' ? '' : 'second'}
          onClick={() => confirm(order, listing.symbol, lockedPerUnit(listing) * order.units)}
        >
          {verdict === 'good' ? 'Food handed over' : 'Hand over without checking'}
        </button>
      )}
      <button class="plain" onClick={() => decline(order, listing.symbol)}>
        I can't serve this order
      </button>
    </Page>
  );
}

function confirm(order: Order, symbol: string, paid: bigint) {
  set({
    ask: {
      title: `Hand over order ${order.id}`,
      button: 'Yes, they have it',
      rows: [
        ['Handed over', `${order.units} ${symbol}`],
        ['To', who(order.holder)],
        ['You receive', formatJmc(paid)],
      ],
      note: 'Only confirm once the customer has the goods. This cannot be undone.',
      call: calls.fulfil(order.id),
      cost: 0n,
      next: () => '#/counter',
    },
  });
}

function decline(order: Order, symbol: string) {
  set({
    ask: {
      title: `Decline order ${order.id}`,
      button: 'Give it back',
      rows: [['Returns to customer', `${order.units} ${symbol}`]],
      note: 'They get their token back and can use it another time.',
      call: calls.cancel(order.id),
      cost: 0n,
      next: () => '#/counter',
    },
  });
}
