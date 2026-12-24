// The one place anything gets signed. It always names the network, the action,
// the amounts, the fee and who pays it.

import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatJmc } from '@wallet/amount';
import type { Ask } from '@wallet/asks';
import { explain, quoteFee, send, set } from '@wallet/session';
import { networkName } from '@wallet/words';
import { useWallet } from '@/wallet';
import { Button, Facts, Notice, Text } from './parts';
import { color } from './theme';

const TABS = ['/', '/counter'];

/** Leaves the form behind, so Back never returns to something already sent. */
function open(path: string) {
  if (router.canDismiss()) router.dismissAll();
  if (TABS.includes(path)) router.navigate(path as Href);
  else router.push(path as Href);
}

export function Approve({ ask }: { ask: Ask }) {
  const { network, snapshot } = useWallet();
  const inset = useSafeAreaInsets();
  const [fee, setFee] = useState<bigint | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const close = () => {
    if (!busy) set({ ask: null });
  };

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
      ? `You need a little more than ${formatJmc(ask.cost + fee)} and have ${formatJmc(snapshot.balance)}.`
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
    <Modal transparent animationType="slide" onRequestClose={close} statusBarTranslucent>
      <View style={styles.room}>
        <Pressable style={styles.shade} onPress={close} accessibilityLabel="Cancel" />
        <View style={[styles.sheet, { paddingBottom: inset.bottom + 20 }]}>
          <View style={styles.grip} />
          <Text kind="title" accessibilityRole="header" style={{ textAlign: 'center' }}>
            {ask.title}
          </Text>
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 12 }}>
            <Facts
              rows={[
                ...ask.rows,
                ['Fee, paid by you', fee === null ? '…' : formatJmc(fee)],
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
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  room: { flex: 1, justifyContent: 'flex-end' },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: '#000000aa' },
  sheet: {
    maxHeight: '88%',
    backgroundColor: color.ground,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 16,
  },
  grip: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: color.line,
  },
});
