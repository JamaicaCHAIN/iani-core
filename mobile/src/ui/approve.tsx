// The one place anything gets signed. It always names the network, the action,
// the amounts, the fee and who pays it.

import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, type Href } from 'expo-router';
import { formatBoth } from '@wallet/amount';
import type { Ask } from '@wallet/asks';
import { explain, quoteFee, send, set } from '@wallet/session';
import { networkName } from '@wallet/words';
import { useWallet } from '@/wallet';
import { Button, Facts, Notice, Text } from './parts';
import { Sheet } from './sheet';

const TABS = ['/', '/counter'];

/** Leaves the form behind, so Back never returns to something already sent. */
function open(path: string) {
  if (router.canDismiss()) router.dismissAll();
  if (TABS.includes(path)) router.navigate(path as Href);
  else router.push(path as Href);
}

export function Approve({ ask }: { ask: Ask }) {
  const { network, snapshot } = useWallet();
  const [fee, setFee] = useState<bigint | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const close = useCallback(() => {
    if (!busy) set({ ask: null });
  }, [busy]);

  useEffect(() => {
    let gone = false;
    quoteFee(ask.call).then(
      (quote) => gone || setFee(quote),
      (e) => gone || setError(explain(e)),
    );
    return () => {
      gone = true;
    };
  }, [ask]);

  // At least one unit must stay behind. An account at exactly zero is
  // forgotten, along with the counter that stops old transactions replaying.
  const short =
    fee !== null && snapshot && ask.cost + fee >= snapshot.balance
      ? `You need a little more than ${formatBoth(ask.cost + fee)} and have ${formatBoth(snapshot.balance)}.`
      : '';

  const approve = async () => {
    setBusy(true);
    setError('');
    try {
      const hash = await send(ask);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      set({ ask: null });
      open(ask.next(hash));
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  };

  return (
    <Sheet close={close} closeLabel="Cancel">
      <Text kind="title" accessibilityRole="header" style={{ textAlign: 'center' }}>
        {ask.title}
      </Text>
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 12 }}>
        <Facts
          rows={[
            ...ask.rows,
            ['Fee, paid by you', fee === null ? '…' : formatBoth(fee)],
            ['Network', network ? networkName(network) : '…'],
          ]}
        />
        {ask.note && <Notice tone="warn">{ask.note}</Notice>}
        {(error || short) !== '' && <Notice tone="bad">{error || short}</Notice>}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button kind="second" label="Cancel" disabled={busy} onPress={close} />
        </View>
        <View style={{ flex: 1.6 }}>
          <Button
            label={busy ? 'Sending…' : ask.button}
            disabled={busy || fee === null || !!short}
            onPress={() => void approve()}
          />
        </View>
      </View>
    </Sheet>
  );
}
