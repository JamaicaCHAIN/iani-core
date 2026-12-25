// The one place anything gets signed. It always names the network, the action,
// the amounts, the fee and who pays it. With fingerprint on, every signature
// needs one. Without it, a phone left open needs the password.

import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, type Href } from 'expo-router';
import { formatIani } from '@wallet/amount';
import type { Ask } from '@wallet/asks';
import { promised } from '@wallet/activity';
import { accountFrom, unlock } from '@wallet/keys';
import { explain, quoteFee, send, set } from '@wallet/session';
import { networkName } from '@wallet/words';
import * as fingerprint from '@/device/fingerprint';
import { proved, useGuard } from '@/guard';
import { useWallet } from '@/wallet';
import { Button, Facts, Field, Notice, secret, Text } from './parts';
import { Sheet } from './sheet';

const TABS = ['/', '/counter'];

/** Leaves the form behind, so Back never returns to something already sent. */
function open(path: string) {
  if (router.canDismiss()) router.dismissAll();
  if (TABS.includes(path)) router.navigate(path as Href);
  else router.push(path as Href);
}

export function Approve({ ask }: { ask: Ask }) {
  const { network, snapshot, activity, vault, account } = useWallet();
  const { resting } = useGuard();
  const [byFinger, setByFinger] = useState(fingerprint.isOn);
  // Kept once set, so the field stays put while the transaction is sent.
  const [needsPassword, setNeedsPassword] = useState(resting);
  if (resting && !needsPassword) setNeedsPassword(true);
  const [password, setPassword] = useState('');
  const [fee, setFee] = useState<bigint | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const close = useCallback(() => {
    if (!busy) set({ ask: null });
  }, [busy]);

  useEffect(() => {
    let gone = false;
    quoteFee(ask).then(
      (quote) => gone || setFee(quote),
      (e) => gone || setError(explain(e)),
    );
    return () => {
      gone = true;
    };
  }, [ask]);

  // An order shown as a code sends nothing, so it needs no IANI.
  const sends = ask.call instanceof Uint8Array;
  // At least one unit must stay behind. An account at exactly zero is
  // forgotten, along with the counter that stops old transactions replaying.
  // Payments still on their way are already spent.
  const free = snapshot ? snapshot.balance - promised(activity) : 0n;
  const short =
    sends && fee !== null && snapshot && ask.cost + fee >= free
      ? `You need a little more than ${formatIani(ask.cost + fee)} and have ${formatIani(free > 0n ? free : 0n)} to spend.`
      : '';

  const asksPassword = !byFinger && (needsPassword || fingerprint.isOn());

  /** Whether the person holding the phone is its owner. */
  const prove = async () => {
    if (!byFinger && !asksPassword) return true;
    const entropy = byFinger
      ? await fingerprint.ask(ask.title)
      : vault && (await unlock(vault, password));
    if (entropy && accountFrom(entropy).address === account?.address) {
      proved();
      return true;
    }
    if (byFinger) {
      setByFinger(false);
      setNeedsPassword(true);
    }
    setError(
      byFinger
        ? "This phone's fingerprints have changed. Use your password, then turn fingerprint on again in Settings."
        : 'Wrong password.',
    );
    return false;
  };

  const approve = async () => {
    setBusy(true);
    setError('');
    try {
      if (!(await prove())) return setBusy(false);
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
            sends
              ? ['Fee, paid by you', fee === null ? '…' : formatIani(fee)]
              : ['Fee', 'Comes out of the IANI locked behind it'],
            ['Network', network ? networkName(network) : '…'],
          ]}
        />
        {ask.note && <Notice tone="warn">{ask.note}</Notice>}
        {asksPassword && (
          <Field
            label="Password"
            hint="To make sure it's you"
            value={password}
            onChangeText={setPassword}
            {...secret}
          />
        )}
        {(error || short) !== '' && <Notice tone="bad">{error || short}</Notice>}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button kind="second" label="Cancel" disabled={busy} onPress={close} />
        </View>
        <View style={{ flex: 1.6 }}>
          <Button
            label={busy ? 'Sending…' : ask.button}
            disabled={busy || fee === null || !!short || (asksPassword && !password)}
            onPress={() => void approve()}
          />
        </View>
      </View>
      {byFinger && (
        <Button
          kind="plain"
          label="Use password instead"
          disabled={busy}
          onPress={() => {
            setByFinger(false);
            setError('');
          }}
        />
      )}
    </Sheet>
  );
}
