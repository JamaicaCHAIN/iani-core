import { Image, View } from 'react-native';
import { router } from 'expo-router';
import { formatJmc } from '@wallet/amount';
import { expiry, find, networkName, plural, same } from '@wallet/words';
import { Button, Loading, RoundIcon, Row, Screen, Text, TicketBadge } from '@/ui/parts';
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
    <Screen
      pull
      dock={
        <>
          <Button wide kind="second" label="Send" onPress={() => router.push('/pay')} />
          <Button wide label="Receive" onPress={() => router.push('/receive')} />
        </>
      }
    >
      <Top live={live} />
      <View style={{ gap: 8, paddingVertical: 14, alignItems: 'flex-start' }}>
        <Text
          testID="balance"
          accessibilityLabel={`Balance ${amount} ${coin}`}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontSize: 52, lineHeight: 62, fontWeight: '800' }}
        >
          {amount}
          <Text style={{ fontSize: 24, fontWeight: '800', color: color.gold }}> {coin}</Text>
        </Text>
        <View
          style={{
            backgroundColor: color.goodGround,
            borderRadius: 9,
            paddingHorizontal: 9,
            paddingVertical: 3,
          }}
        >
          <Text kind="label" style={{ color: color.green, fontWeight: '700' }}>
            {networkName(network)}
          </Text>
        </View>
      </View>

      {orders.map((order) => (
        <Row
          key={`${order.id}`}
          icon={<RoundIcon name="receipt" />}
          title="Waiting at the counter"
          detail={`Order ${order.id}, ${plural(order.units, find(snapshot, order.goods)?.symbol ?? '')}`}
          side="Show code"
          onPress={() => router.push(`/order/${order.id}`)}
        />
      ))}

      <Text kind="heading">Tokens</Text>
      <Row
        icon={
          <Image
            source={require('../../../assets/icon.png')}
            style={{ width: 46, height: 46, borderRadius: 23 }}
          />
        }
        title="JamaicaCHAIN"
        detail={`${amount} JMC`}
      />
      {mine.map((listing) => {
        const units = snapshot.held.get(listing.id)!;
        return (
          <Row
            key={`${listing.id}`}
            icon={<TicketBadge symbol={listing.symbol} />}
            title={listing.redeemsFor}
            detail={plural(units, listing.symbol)}
            side={formatJmc(listing.price * units)}
            sideDetail={expiry(listing, snapshot.height, network.spacing)}
            onPress={() => router.push(`/token/${listing.id}`)}
          />
        );
      })}
      {mine.length === 0 && (
        <Row
          icon={<RoundIcon name="fast-food" />}
          title="Get your first token"
          detail="A plate, a patty or a bag of apples from a seller"
          onPress={() => router.navigate('/shop')}
        />
      )}
    </Screen>
  );
}
