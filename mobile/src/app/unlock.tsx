import { useState } from 'react';
import { Image, View } from 'react-native';
import { accountFrom, unlock } from '@wallet/keys';
import { explain, signIn } from '@wallet/session';
import { short } from '@wallet/words';
import { Forget } from '@/ui/forms';
import { Button, Field, Screen, secret, Text } from '@/ui/parts';
import { useWallet } from '@/wallet';

export default function Unlock() {
  const { vault } = useWallet();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);
  if (!vault) return null;
  const open = async () => {
    setBusy(true);
    try {
      const entropy = await unlock(vault, password);
      if (entropy) return signIn(accountFrom(entropy));
      setError('Wrong password.');
    } catch (e) {
      setError(explain(e));
    }
    setBusy(false);
  };
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 12, paddingTop: 72, paddingBottom: 24 }}>
        <Image
          source={require('../../assets/icon.png')}
          style={{ width: 88, height: 88, borderRadius: 22 }}
        />
        <Text kind="title" accessibilityRole="header">
          Welcome back
        </Text>
        <Text kind="soft">{short(vault.address)}</Text>
      </View>
      <Field
        label="Password"
        error={error}
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={() => password && !busy && void open()}
        {...secret}
      />
      <Button
        label={busy ? 'Unlocking…' : 'Unlock'}
        disabled={!password || busy}
        onPress={() => void open()}
      />
      {leaving ? (
        <Forget cancel={() => setLeaving(false)} />
      ) : (
        <Button
          kind="plain"
          label="Forgot it? Restore from your 12 words"
          onPress={() => setLeaving(true)}
        />
      )}
    </Screen>
  );
}
