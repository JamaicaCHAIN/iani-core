import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { formatIani } from '@wallet/amount';
import * as asks from '@wallet/asks';
import { lockedPerUnit } from '@wallet/chain/node';
import { check, read } from '@wallet/links';
import { set } from '@wallet/session';
import { find, plural, same, who } from '@wallet/words';
import { Button, Facts, Loading, Notice, Screen, Text } from '@/ui/parts';
import { useLive } from '@/wallet';

const VERDICTS = {
  good: ['good', 'This is the right customer. Their phone holds the key that placed this order.'],
  old: ['warn', 'This code is too old. Ask them to show the live code on their own phone.'],
  wrong: ['bad', 'Do not hand anything over. This code was not made by whoever placed the order.'],
  missing: ['warn', 'Customer not checked. Order numbers are public. Scan the code on their phone.'],
} as const;

/** What the seller sees after scanning a customer's code. */
export default function CheckOrder() {
  const live = useLive();
  const params = useLocalSearchParams<{ id: string; code?: string }>();
  // Judged by when it was scanned, so it doesn't go stale while food is plated.
  const [arrived] = useState(() => Math.floor(Date.now() / 1000));
  if (!live) return <Loading back />;
  const { snapshot, network, account } = live;
  const id = BigInt(params.id);
  const link = params.code ? read(params.code) : null;
  const proof = link?.page === 'check' && link.order === id ? link.proof : null;
  const order = snapshot.orders.find((o) => o.id === id);
  const listing = order && find(snapshot, order.goods);

  if (!order || !listing) {
    return (
      <Screen title={`Order ${id}`} back>
        <Notice>
          This order is not open. It was already handed over or called off, or your node has not
          seen it yet.
        </Notice>
      </Screen>
    );
  }
  if (!same(listing.seller, account.id)) {
    return (
      <Screen title={`Order ${id}`} back>
        <Notice>This order is for another seller.</Notice>
      </Screen>
    );
  }

  const verdict = check(proof, order.holder, network.genesis, order.id, arrived);
  const [tone, message] = VERDICTS[verdict];
  return (
    <Screen title={`Order ${id}`} back>
      <Notice tone={tone}>{message}</Notice>
      <Text style={{ textAlign: 'center', fontSize: 24, lineHeight: 30, fontWeight: '700' }}>
        {plural(order.units, listing.symbol)}
      </Text>
      <Text kind="soft" style={{ textAlign: 'center' }}>
        {listing.redeemsFor}
      </Text>
      <Facts
        rows={[
          ['Customer', who(order.holder)],
          ['You will receive', formatIani(lockedPerUnit(listing) * order.units)],
          ['Confirmations', `${Math.max(snapshot.height - order.openedAt + 1, 1)}`],
        ]}
      />
      {verdict !== 'good' && (
        <Button label="Scan their code" onPress={() => router.replace('/scan')} />
      )}
      {verdict !== 'wrong' && (
        <Button
          kind={verdict === 'good' ? 'main' : 'second'}
          label={verdict === 'good' ? 'Food handed over' : 'Hand over without checking'}
          onPress={() => set({ ask: asks.handOver(order, listing) })}
        />
      )}
      <Button
        kind="plain"
        label="I can't serve this order"
        onPress={() => set({ ask: asks.decline(order, listing.symbol) })}
      />
    </Screen>
  );
}
