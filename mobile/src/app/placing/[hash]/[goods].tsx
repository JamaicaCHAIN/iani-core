import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { settled } from '@wallet/activity';
import { same, status } from '@wallet/words';
import { Loading, Notice, Screen, Text } from '@/ui/parts';
import { useLive, useWallet } from '@/wallet';

/** Between signing an order and it getting a number from the chain. */
export default function Placing() {
  const live = useLive();
  const { activity } = useWallet();
  const { hash, goods } = useLocalSearchParams<{ hash: string; goods: string }>();
  const entry = activity.find((e) => e.hash === hash);
  const order = live?.snapshot.orders.findLast(
    (o) =>
      same(o.holder, live.account.id) &&
      o.goods === BigInt(goods) &&
      entry?.block?.height === o.openedAt,
  );
  useEffect(() => {
    // Replaced, so Back doesn't return to this waiting page.
    if (order) router.replace(`/order/${order.id}`);
  }, [order?.id]);
  if (!live) return <Loading back />;
  const over = !entry || entry.error || settled(entry);
  return (
    <Screen title="Placing your order" back>
      {over ? (
        <Notice>
          {entry ? status(entry, live.snapshot.height) : 'This order is not in your activity.'}
        </Notice>
      ) : (
        <Text accessibilityLiveRegion="polite">
          Waiting for a miner to include it. Your code appears here by itself.
        </Text>
      )}
    </Screen>
  );
}
