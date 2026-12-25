import { useEffect, useState } from 'react';
import { AppState, Image, View } from 'react-native';
import { accountFrom, unlock } from '@wallet/keys';
import { explain, signIn } from '@wallet/session';
import { short } from '@wallet/words';
import * as fingerprint from '@/device/fingerprint';
import { isArriving } from '@/guard';
import { Forget } from '@/ui/forms';
import { Button, Field, Screen, secret, Text, Toggle } from '@/ui/parts';
import { useWallet } from '@/wallet';

export default function Unlock() {
  const { vault } = useWallet();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [byFinger, setByFinger] = useState(fingerprint.isOn);
  const [remember, setRemember] = useState(false);

  const touchToOpen = async () => {
    setError('');
    try {
      const entropy = await fingerprint.ask('Open LIGNUM');
      const account = entropy && accountFrom(entropy);
      if (account && account.address === vault?.address) return signIn(account);
      setByFinger(false);
      setError("This phone's fingerprints have changed. Use your password.");
    } catch {
      // They cancelled, or it didn't match. The button and the password are there.
    }
  };
  useEffect(() => {
    if (byFinger && isArriving() && AppState.currentState === 'active') void touchToOpen();
  }, []);

  if (!vault) return null;
  const open = async () => {
    setBusy(true);
    try {
      const entropy = await unlock(vault, password);
      if (entropy) {
        if (remember) await fingerprint.turnOn(entropy).catch(() => undefined);
        return signIn(accountFrom(entropy));
      }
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
      {byFinger && (
        <Button label="Use fingerprint or face" onPress={() => void touchToOpen()} />
      )}
      <Field
        label="Password"
        error={error}
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={() => password && !busy && void open()}
        {...secret}
      />
      {!byFinger && fingerprint.canUse() && (
        <Toggle
          title="Fingerprint or face"
          detail="Use it next time, and to approve payments."
          on={remember}
          onChange={setRemember}
        />
      )}
      <Button
        kind={byFinger ? 'second' : 'main'}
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
