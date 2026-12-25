// Turns what others send into words, and spots what is new since the last look.

import type { Arrival } from '@wallet/arrivals';
import type { Entry } from '@wallet/activity';
import { formatIani } from '@wallet/amount';
import type { Snapshot } from '@wallet/chain/node';
import { fromAddress } from '@wallet/keys';
import { find, plural, same, short } from '@wallet/words';
import type { Href } from 'expo-router';
import type { Live } from './wallet';

export function titleOf(arrival: Arrival, snapshot: Snapshot): string {
  const { goods } = arrival;
  if (!goods) return `Received ${formatIani(BigInt(arrival.amount))}`;
  const symbol = find(snapshot, BigInt(goods.id))?.symbol ?? 'tokens';
  return `${goods.used ? 'Used' : goods.sold ? 'Sold' : 'Received'} ${plural(BigInt(goods.units), symbol)}`;
}

export type Item = { at: number } & (
  | { entry: Entry; arrival?: undefined }
  | { arrival: Arrival; entry?: undefined }
);

/** Everything sent and received, newest first. */
export function timeline(activity: Entry[], arrivals: Arrival[]): Item[] {
  const items: Item[] = [
    ...activity.map((entry) => ({ at: entry.at ?? 0, entry })),
    ...arrivals.map((arrival) => ({ at: arrival.at, arrival })),
  ];
  return items.sort((a, b) => b.at - a.at);
}

export interface Alert {
  key: string;
  title: string;
  detail: string;
  screen: Href;
}

/** Orders this seller has to answer. */
const waitingOrders = ({ snapshot, account }: Live) =>
  snapshot.orders.flatMap((order) => {
    const listing = find(snapshot, order.goods);
    return listing && same(listing.seller, account.id) ? [{ order, listing }] : [];
  });

export function alertsFor(live: Live, arrivals: Arrival[]): Alert[] {
  const orders = waitingOrders(live).map(({ order, listing }) => ({
    key: `order-${order.id}-${order.openedAt}`,
    title: plural(order.units, listing.symbol),
    detail: `Order ${order.id} is waiting`,
    screen: `/check/${order.id}` as Href,
  }));
  // Older ones came while the phone was away. They are in Activity.
  const fresh = arrivals.filter((a) => a.block.height >= live.snapshot.height - 1);
  return [
    ...orders,
    ...fresh.map((arrival) => {
      const { goods } = arrival;
      const listing = goods && find(live.snapshot, BigInt(goods.id));
      const known = fromAddress(arrival.from);
      return {
        key: arrival.key,
        title: titleOf(arrival, live.snapshot),
        detail: goods?.used
          ? `Handed over: ${listing?.redeemsFor ?? 'your order'}`
          : goods?.sold
          ? `${formatIani(BigInt(arrival.amount))} now, the rest when you hand it over`
          : goods
            ? (listing?.redeemsFor ?? 'It is in your wallet')
            : `From ${known ? short(arrival.from) : 'someone'}`,
        screen: `/entry/${arrival.key}` as Href,
      };
    }),
  ];
}
