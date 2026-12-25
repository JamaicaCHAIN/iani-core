import { Image, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { formatIani } from '@wallet/amount';
import { waiting } from '@wallet/activity';
import { expiry, find, networkName, plural, same, span } from '@wallet/words';
import { Button, Loading, RoundIcon, Row, Screen, Text, TicketBadge } from '@/ui/parts';
import { color } from '@/ui/theme';
import { Top } from '@/ui/top';
import { showing } from '@wallet/session';
import { useLive, useWallet } from '@/wallet';

export default function Home() {
  const live = useLive();
  const wallet = useWallet();
  const { activity } = wallet;
  if (!live) return <Loading title="LIGNUM" />;
  const { snapshot, network, account } = live;
  const mine = snapshot.listings.filter((l) => snapshot.held.has(l.id));
  const orders = snapshot.orders.filter((o) => same(o.holder, account.id));
  const coming = activity.filter(waiting);
  const [amount, coin] = formatIani(snapshot.balance).split(' ');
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

      {mine.map((listing) => {
        const code = showing(wallet, listing.id);
        return (
          code && (
            <Row
              key={code.number}
              icon={<RoundIcon name="qr-code" />}
              title="Your code is ready"
              detail={plural(BigInt(code.units), listing.symbol)}
              side="Show code"
              onPress={() => router.push(`/code/${code.number}`)}
            />
          )
        );
      })}
      {coming.map((entry) => {
        const goods = entry.brings && find(snapshot, BigInt(entry.brings.goods));
        return (
          <Row
            key={entry.hash}
            icon={goods ? <TicketBadge symbol={goods.symbol} /> : <RoundIcon name="time-outline" />}
            title={entry.title}
            detail={`On its way. Usually ${span(1, network.spacing)}.`}
            onPress={() =>
              router.push((entry.page?.startsWith('/placing') ? entry.page : `/entry/${entry.hash}`) as Href)
            }
          />
        );
      })}

      <Text kind="heading">Tokens</Text>
      <Row
        icon={
          <Image
            source={require('../../../assets/icon.png')}
            style={{ width: 46, height: 46, borderRadius: 23 }}
          />
        }
        title="IANI"
        detail={`${amount} IANI`}
      />
      {mine.map((listing) => {
        const units = snapshot.held.get(listing.id)!;
        return (
          <Row
            key={`${listing.id}`}
            icon={<TicketBadge symbol={listing.symbol} />}
            title={listing.redeemsFor}
            detail={plural(units, listing.symbol)}
            side={formatIani(listing.price * units)}
            sideDetail={expiry(listing, snapshot.height, network.spacing)}
            onPress={() => router.push(`/token/${listing.id}`)}
          />
        );
      })}
      {mine.length === 0 && !coming.some((entry) => entry.brings) && (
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
