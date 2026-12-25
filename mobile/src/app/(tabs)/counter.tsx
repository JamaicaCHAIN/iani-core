import { router } from 'expo-router';
import { find, plural, same } from '@wallet/words';
import { Record } from '@/ui/forms';
import { Button, Loading, RoundIcon, Row, Screen, Text, Toggle, TokenRow } from '@/ui/parts';
import { sell, useGuard } from '@/guard';
import { useLive } from '@/wallet';

export default function Counter() {
  const live = useLive();
  const { selling } = useGuard();
  if (!live) return <Loading title="Counter" />;
  const { snapshot, network, account } = live;
  const mine = snapshot.listings.filter((l) => same(l.seller, account.id)).reverse();
  const numbers = new Set(mine.map((l) => l.id));
  const waiting = snapshot.orders.filter((o) => numbers.has(o.goods));
  return (
    <Screen title="Counter" pull>
      <Button label="Scan a customer's code" onPress={() => router.push('/scan')} />
      <Toggle
        title="Open for orders"
        detail="Keeps this phone awake and unlocked, so you hear each order come in."
        on={selling}
        onChange={sell}
      />
      <Text kind="heading">Orders waiting</Text>
      {waiting.length === 0 && <Text kind="soft">None right now. New ones show up here.</Text>}
      {waiting.map((order) => (
        <Row
          key={`${order.id}`}
          icon={<RoundIcon name="receipt" />}
          title={`Order ${order.id}`}
          detail={plural(order.units, find(snapshot, order.goods)!.symbol)}
          side="Open"
          onPress={() => router.push(`/check/${order.id}`)}
        />
      ))}
      <Text kind="heading">What I sell</Text>
      {mine.length > 0 && <Record snapshot={snapshot} seller={account.id} />}
      <Button kind="second" label="List something new" onPress={() => router.push('/list')} />
      {mine.map((listing) => (
        <TokenRow
          key={`${listing.id}`}
          listing={listing}
          height={snapshot.height}
          spacing={network.spacing}
          onPress={() => router.push(`/mine/${listing.id}`)}
        />
      ))}
    </Screen>
  );
}
