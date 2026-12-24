import { View } from 'react-native';
import { router } from 'expo-router';
import { formatJmc } from '@wallet/amount';
import { find, networkName, plural, same, short } from '@wallet/words';
import { Action, Button, Loading, RoundIcon, Row, Screen, Text, TokenRow } from '@/ui/parts';
import { color } from '@/ui/theme';
import { Top } from '@/ui/top';
import { useLive } from '@/wallet';

export default function Home() {
  const live = useLive();
  if (!live) return <Loading title="JamWallet" />;
  const { snapshot, network, account } = live;
  const mine = snapshot.listings.filter((l) => snapshot.held.has(l.id));
  const orders = snapshot.orders.filter((o) => same(o.holder, account.id));
  const [amount, coin] = formatJmc(snapshot.balance).split(' ');
  return (
    <Screen pull>
      <Top />
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Text kind="strong">{short(account.address)}</Text>
        <Text kind="label">{networkName(network)}</Text>
      </View>
      <View style={{ alignItems: 'center', paddingVertical: 20 }}>
        <Text
          testID="balance"
          accessibilityLabel={`Balance ${amount} ${coin}`}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontSize: 50, lineHeight: 60, fontWeight: '800' }}
        >
          {amount}
          <Text style={{ fontSize: 22, fontWeight: '700', color: color.gold }}> {coin}</Text>
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Action icon="qr-code" label="Receive" onPress={() => router.push('/receive')} />
        <Action icon="paper-plane" label="Pay" onPress={() => router.push('/pay')} />
        <Action icon="scan" label="Scan" onPress={() => router.push('/scan')} />
        <Action icon="fast-food" label="Buy" onPress={() => router.navigate('/shop')} />
      </View>

      {orders.length > 0 && <Text kind="heading">Waiting at the counter</Text>}
      {orders.map((order) => (
        <Row
          key={`${order.id}`}
          icon={<RoundIcon name="receipt" />}
          title={`Order ${order.id}`}
          detail={plural(order.units, find(snapshot, order.goods)?.symbol ?? '')}
          side="Show code"
          onPress={() => router.push(`/order/${order.id}`)}
        />
      ))}

      <Text kind="heading">My tokens</Text>
      {mine.length === 0 && (
        <>
          <Text kind="soft">Nothing yet. Buy a plate, a patty or a bag of apples to see it here.</Text>
          <Button kind="second" label="See what's for sale" onPress={() => router.navigate('/shop')} />
        </>
      )}
      {mine.map((listing) => (
        <TokenRow
          key={`${listing.id}`}
          listing={listing}
          units={snapshot.held.get(listing.id)}
          height={snapshot.height}
          spacing={network.spacing}
          onPress={() => router.push(`/token/${listing.id}`)}
        />
      ))}
    </Screen>
  );
}
