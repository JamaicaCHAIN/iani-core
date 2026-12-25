// Every request to sign, worded once, so the web page and the phone app always
// tell people the same thing about the same transaction.

import { formatIani } from './amount.ts';
import { calls, ORDER_LIFE, type NewListing } from './chain/calls.ts';
import { lockedPerUnit, type Listing, type Network, type Order } from './chain/node.ts';
import { fromAddress } from './keys.ts';
import { plural, span, who } from './words.ts';

export interface Ask {
  /** What will happen, in plain words. */
  title: string;
  button: string;
  rows: [label: string, value: string][];
  note?: string;
  /** The transaction, or for an order that is only shown as a code, what it is for. */
  call: Uint8Array | { listing: Listing; units: bigint };
  /** IANI that leaves the account, not counting the fee. */
  cost: bigint;
  /** Goods it brings to the account. */
  brings?: { goods: bigint; units: bigint };
  /** Page to open once it is sent. */
  next: (hash: string) => string;
}

const home = () => '/';
const counter = () => '/counter';

export const pay = (to: string, amount: bigint): Ask => ({
  title: `Pay ${formatIani(amount)}`,
  button: `Pay ${formatIani(amount)}`,
  rows: [
    ['Amount', formatIani(amount)],
    ['To', to],
  ],
  note: 'Payments cannot be reversed.',
  call: calls.pay(fromAddress(to)!, amount),
  cost: amount,
  next: home,
});

export function buy(listing: Listing, units: bigint, height: number, network: Network): Ask {
  const cost = listing.price * units;
  const locked = lockedPerUnit(listing) * units;
  return {
    title: `Buy ${plural(units, listing.symbol)}`,
    button: `Pay ${formatIani(cost)}`,
    rows: [
      ['Buy', `${plural(units, listing.symbol)} (listing ${listing.id})`],
      ['Each one gets you', listing.redeemsFor],
      ['Seller', who(listing.seller)],
      ['You pay', formatIani(cost)],
      ['Seller gets now', formatIani(cost - locked)],
      ['Locked until handover', formatIani(locked)],
      ['Use it within', span(listing.expiresAt - height + 1, network.spacing)],
    ],
    note: `If the seller never hands it over, you can take back ${formatIani(locked)} after it expires. The rest is not refundable.`,
    call: calls.buy(listing.id, units),
    cost,
    brings: { goods: listing.id, units },
    next: home,
  };
}

export const give = (listing: Listing, to: string, units: bigint): Ask => ({
  title: `Give ${plural(units, listing.symbol)}`,
  button: 'Give it',
  rows: [
    ['Give', `${plural(units, listing.symbol)} (listing ${listing.id})`],
    ['To', to],
  ],
  note: 'They can use it, pass it on or refund it. You cannot take it back.',
  call: calls.send(listing.id, fromAddress(to)!, units),
  cost: 0n,
  next: home,
});

export const present = (listing: Listing, units: bigint, network: Network): Ask => ({
  title: `Order ${plural(units, listing.symbol)}`,
  button: "I'm at the counter",
  rows: [
    ['Present', `${plural(units, listing.symbol)} (listing ${listing.id})`],
    ['You should receive', listing.redeemsFor],
    ['From', who(listing.seller)],
  ],
  note: `If the seller doesn't answer, you can take the order back after ${span(network.window, network.spacing)}.`,
  call: calls.present(listing.id, units),
  cost: 0n,
  next: (hash) => `/placing/${hash}/${listing.id}`,
});

/** Signs an order the seller can redeem with one scan. Nothing is sent. */
export const order = (listing: Listing, units: bigint, network: Network): Ask => ({
  title: `Use ${plural(units, listing.symbol)}`,
  button: 'Show my code',
  rows: [
    ['Use', `${plural(units, listing.symbol)} (listing ${listing.id})`],
    ['You should receive', listing.redeemsFor],
    ['From', who(listing.seller)],
    ['Code is good for', span(ORDER_LIFE, network.spacing)],
  ],
  note: 'Only show the code at the counter. Whoever scans it can use up your token and pay the seller.',
  call: { listing, units },
  cost: 0n,
  next: (number) => `/code/${number}`,
});

export const takeBack = (order: Order, symbol: string): Ask => ({
  title: `Take back order ${order.id}`,
  button: 'Take it back',
  rows: [['Returns to you', plural(order.units, symbol)]],
  call: calls.cancel(order.id),
  cost: 0n,
  next: home,
});

export const refund = (listing: Listing, units: bigint): Ask => ({
  title: `Return ${plural(units, listing.symbol)}`,
  button: 'Take back my IANI',
  rows: [
    ['Return', `${plural(units, listing.symbol)} (listing ${listing.id})`],
    ['You get back', formatIani(lockedPerUnit(listing) * units)],
  ],
  note: 'This listing expired, so the IANI locked behind it is yours to take back.',
  call: calls.refund(listing.id, units),
  cost: 0n,
  next: home,
});

export function list(listing: NewListing, blocks: number, spacing: number): Ask {
  const locked = lockedPerUnit(listing);
  return {
    title: `List ${listing.symbol}`,
    button: 'Put it on sale',
    rows: [
      ['Sell', `${listing.maxUnits} ${listing.symbol}`],
      ['Each one gets the buyer', listing.redeemsFor],
      ['Price each', formatIani(listing.price)],
      ['You get at sale', formatIani(listing.price - locked)],
      ['You get on handover', formatIani(locked)],
      ['Open for', span(blocks, spacing)],
    ],
    note: 'The price and the promise can never be changed. IANI can rise or fall, and you still owe whatever you have sold.',
    call: calls.list(listing),
    cost: 0n,
    next: counter,
  };
}

export const handOver = (order: Order, listing: Listing): Ask => ({
  title: `Hand over order ${order.id}`,
  button: 'Yes, they have it',
  rows: [
    ['Handed over', plural(order.units, listing.symbol)],
    ['To', who(order.holder)],
    ['You receive', formatIani(lockedPerUnit(listing) * order.units)],
  ],
  note: 'Only confirm once the customer has the goods. This cannot be undone.',
  call: calls.fulfil(order.id),
  cost: 0n,
  next: counter,
});

export const decline = (order: Order, symbol: string): Ask => ({
  title: `Decline order ${order.id}`,
  button: 'Give it back',
  rows: [['Returns to customer', plural(order.units, symbol)]],
  note: 'They get their token back and can use it another time.',
  call: calls.cancel(order.id),
  cost: 0n,
  next: counter,
});
