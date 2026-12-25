import { router, useLocalSearchParams } from 'expo-router';
import { read } from '@wallet/links';
import { find, plural, span } from '@wallet/words';
import { useStayOpen } from '@/guard';
import { Button, Loading, Missing, Notice, QrCode, Screen, Text } from '@/ui/parts';
import { useLive, useWallet } from '@/wallet';

/** A signed order the seller scans once. */
export default function MyCode() {
  const live = useLive();
  const { shown, seen } = useWallet();
  const { number } = useLocalSearchParams<{ number: string }>();
  const order = shown.find((o) => o.number === number);
  const used = seen.arrivals.some((a) => a.goods?.used === number);
  const left = order && live ? order.lastBlock - live.snapshot.height : 0;
  useStayOpen(!used && left > 0);
  if (!live) return <Loading back />;
  const listing = order && find(live.snapshot, BigInt(order.goods));
  if (!order || !listing) return <Missing what="That code is not on this phone." />;
  return (
    <Screen title="Your order" back>
      <Text style={{ textAlign: 'center', fontSize: 24, lineHeight: 30, fontWeight: '700' }}>
        {plural(BigInt(order.units), listing.symbol)}
      </Text>
      <Text kind="soft" style={{ textAlign: 'center' }}>
        {listing.redeemsFor}
      </Text>
      {used ? (
        <Notice tone="good">Handed over: {listing.redeemsFor}. Enjoy it.</Notice>
      ) : left > 0 ? (
        <>
          <QrCode link={read(order.link)!} label="Code for your order" />
          <Text>Let the seller scan this, then take your food. You don't have to wait.</Text>
          <Text kind="soft">Good for {span(left, live.network.spacing)}.</Text>
        </>
      ) : (
        <Notice>
          This code has run out. If you got your food, there is nothing left to do. If not, your
          token is still yours.
        </Notice>
      )}
      {(used || left <= 0) && (
        <Button label="Back to my wallet" onPress={() => router.dismissTo('/')} />
      )}
    </Screen>
  );
}
