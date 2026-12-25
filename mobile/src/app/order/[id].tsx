import { useMemo, useRef } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import * as asks from '@wallet/asks';
import { prove } from '@wallet/links';
import { set } from '@wallet/session';
import { find, plural, same, span } from '@wallet/words';
import { Button, Loading, Notice, QrCode, Screen, Text } from '@/ui/parts';
import { useStayOpen } from '@/guard';
import { useClock, useLive } from '@/wallet';

const RENEW = 30;

export default function MyOrder() {
  const live = useLive();
  const id = BigInt(useLocalSearchParams<{ id: string }>().id);
  const now = useClock();
  const order = live?.snapshot.orders.find((o) => o.id === id && same(o.holder, live.account.id));
  useStayOpen(!!order);
  // Remembered so the page can say how the order ended.
  const seen = useRef<{ goods: bigint; held: bigint } | null>(null);
  if (live && order) {
    seen.current = { goods: order.goods, held: live.snapshot.held.get(order.goods) ?? 0n };
  }
  // A new code twice a minute, so a photo of the screen is soon useless.
  const time = now - (now % RENEW);
  const account = live?.account;
  const genesis = live?.network.genesis;
  const proof = useMemo(
    () => (account && genesis ? prove(account, genesis, id, time) : null),
    [account, genesis, id, time],
  );
  if (!live) return <Loading back />;
  const { snapshot, network } = live;

  if (!order) {
    const was = seen.current;
    const listing = was && find(snapshot, was.goods);
    const returned = was && (snapshot.held.get(was.goods) ?? 0n) > was.held;
    return (
      <Screen title={`Order ${id}`} back>
        {!was ? (
          <Notice>This order is closed.</Notice>
        ) : returned ? (
          <Notice>The order was called off. Your token is back in your wallet.</Notice>
        ) : (
          <Notice tone="good">Handed over: {listing?.redeemsFor}. Enjoy it.</Notice>
        )}
        <Button label="Back to my wallet" onPress={() => router.dismissTo('/')} />
      </Screen>
    );
  }

  const listing = find(snapshot, order.goods);
  const symbol = listing?.symbol ?? '';
  const wait = order.openedAt + network.window - snapshot.height;
  return (
    <Screen title={`Order ${order.id}`} back>
      <Text style={{ textAlign: 'center', fontSize: 24, lineHeight: 30, fontWeight: '700' }}>
        {plural(order.units, symbol)}
      </Text>
      <Text kind="soft" style={{ textAlign: 'center' }}>
        {listing?.redeemsFor}
      </Text>
      <QrCode link={{ page: 'check', order: order.id, proof }} label={`Code for order ${order.id}`} />
      <Text>Let the seller scan this. Wait for the food before they confirm.</Text>
      {wait > 0 ? (
        <Text kind="soft">
          No answer? You can take the order back in {span(wait, network.spacing)}.
        </Text>
      ) : (
        <Button
          kind="second"
          label="Take the order back"
          onPress={() => set({ ask: asks.takeBack(order, symbol) })}
        />
      )}
    </Screen>
  );
}
