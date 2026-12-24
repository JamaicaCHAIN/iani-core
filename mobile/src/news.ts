// What the bell shows. All of it is worked out on the phone from the chain.

import type { Href } from 'expo-router';
import type { Entry } from '@wallet/activity';
import { find, plural, same, span } from '@wallet/words';
import type { IconName } from '@/ui/parts';
import type { Live } from '@/wallet';

export interface News {
  key: string;
  icon: IconName;
  title: string;
  detail: string;
  screen: Href;
}

/** Seconds before a token expires that its holder is reminded. */
const SOON = 6 * 3600;

export function newsFor({ snapshot, network, account }: Live, activity: Entry[]): News[] {
  const news: News[] = [];
  for (const order of snapshot.orders) {
    const listing = find(snapshot, order.goods);
    if (!listing) continue;
    const what = plural(order.units, listing.symbol);
    if (same(listing.seller, account.id)) {
      news.push({
        key: `sell${order.id}`,
        icon: 'storefront',
        title: `Order ${order.id} is waiting`,
        detail: `A customer wants ${what}`,
        screen: `/check/${order.id}` as Href,
      });
    }
    if (same(order.holder, account.id)) {
      news.push({
        key: `buy${order.id}`,
        icon: 'receipt',
        title: `Show your code for order ${order.id}`,
        detail: what,
        screen: `/order/${order.id}` as Href,
      });
    }
  }
  for (const [id, units] of snapshot.held) {
    const listing = find(snapshot, id);
    if (!listing) continue;
    const left = listing.expiresAt - snapshot.height;
    if (left * network.spacing > SOON) continue;
    news.push({
      key: `token${id}`,
      icon: 'hourglass',
      title: left < 0 ? `${listing.symbol} expired` : `${listing.symbol} expires soon`,
      detail:
        left < 0
          ? `Take back the IANI locked behind ${plural(units, listing.symbol)}`
          : `${span(left + 1, network.spacing)} left to use ${plural(units, listing.symbol)}`,
      screen: `/token/${id}` as Href,
    });
  }
  for (const entry of activity) {
    if (!entry.error && entry.state !== 'expired') continue;
    news.push({
      key: entry.hash,
      icon: 'alert-circle',
      title: `${entry.title} didn't go through`,
      detail: entry.error ?? 'It was never included, so nothing was spent.',
      screen: '/activity',
    });
  }
  return news;
}
