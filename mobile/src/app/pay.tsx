import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { formatBoth, parseIani } from '@wallet/amount';
import * as asks from '@wallet/asks';
import { set } from '@wallet/session';
import { useAddress } from '@/ui/forms';
import { Button, Field, Loading, Screen } from '@/ui/parts';
import { useLive } from '@/wallet';

export default function Pay() {
  const live = useLive();
  const params = useLocalSearchParams<{ to?: string }>();
  const { to, field } = useAddress(params.to);
  const [text, setText] = useState('');
  if (!live) return <Loading title="Pay" back />;
  const { balance } = live.snapshot;
  const amount = parseIani(text);
  const error = !text
    ? null
    : amount === null
      ? 'Write an amount like 12 or 0.5, with up to 8 decimals.'
      : amount >= balance
        ? 'That is more than you can send.'
        : null;
  return (
    <Screen title="Pay" back>
      {field}
      <Field
        label="Amount in IANI"
        hint={amount ? `That is ${formatBoth(amount)}` : `You have ${formatBoth(balance)}`}
        error={error}
        value={text}
        onChangeText={setText}
        keyboardType="decimal-pad"
      />
      <Button
        label="Review"
        disabled={!to || !amount || !!error}
        onPress={() => set({ ask: asks.pay(to!, amount!) })}
      />
    </Screen>
  );
}
