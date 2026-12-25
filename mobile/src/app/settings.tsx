import { useState } from 'react';
import { router } from 'expo-router';
import { accountFrom, unlock } from '@wallet/keys';
import { explain, signOut, useNode as connect } from '@wallet/session';
import { networkName } from '@wallet/words';
import { Forget } from '@/ui/forms';
import * as fingerprint from '@/device/fingerprint';
import { Button, exact, Facts, Field, Screen, secret, Text, Toggle } from '@/ui/parts';
import { useWallet } from '@/wallet';

const isWeb = (text: string) => /^https?:\/\/[^\s/]+/.test(text);

export default function Settings() {
  const { network, snapshot, nodeUrl } = useWallet();
  const [url, setUrl] = useState(nodeUrl);
  const [leaving, setLeaving] = useState(false);
  return (
    <Screen title="Settings" back>
      <Facts
        rows={[
          ['Network', network ? networkName(network) : 'Not connected'],
          ['Newest block', snapshot ? `#${snapshot.height}` : '…'],
        ]}
      />
      <Text kind="heading">Security</Text>
      {fingerprint.canUse() && <Fingerprint />}
      <Button kind="second" label="Show my 12 words" onPress={() => router.push('/backup')} />
      <Button kind="second" label="Lock now" onPress={signOut} />
      <Text kind="heading">Node</Text>
      <Text kind="soft">
        Your node tells the wallet what is on the chain. Use your own, or one run by someone you
        trust.
      </Text>
      <Field
        label="Address"
        error={url && !isWeb(url) ? 'Start with http:// or https://' : null}
        value={url}
        onChangeText={(text) => setUrl(text.trim())}
        {...exact}
      />
      <Button
        kind="second"
        label="Use this node"
        disabled={url === nodeUrl || (url !== '' && !isWeb(url))}
        onPress={() => connect(url)}
      />
      {leaving ? (
        <Forget cancel={() => setLeaving(false)} />
      ) : (
        <Button
          kind="plain"
          label="Remove wallet from this phone"
          onPress={() => setLeaving(true)}
        />
      )}
      <Text kind="label" style={{ textAlign: 'center' }}>
        Test version, not audited. Coins here are worth nothing.
      </Text>
    </Screen>
  );
}

/** Turning it on takes the password, because the phone must be handed the key. */
function Fingerprint() {
  const { vault, account } = useWallet();
  const [on, setOn] = useState(fingerprint.isOn);
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const change = (next: boolean) => {
    setError('');
    setPassword('');
    setAsking(next);
    if (!next) {
      setOn(false);
      void fingerprint.turnOff();
    }
  };
  const turnOn = async () => {
    setBusy(true);
    setError('');
    try {
      const entropy = vault && (await unlock(vault, password));
      if (entropy && accountFrom(entropy).address === account?.address) {
        await fingerprint.turnOn(entropy);
        setOn(true);
        setAsking(false);
        setPassword('');
      } else setError('Wrong password.');
    } catch (e) {
      setError(explain(e));
    }
    setBusy(false);
  };
  return (
    <>
      <Toggle
        title="Fingerprint or face"
        detail="Opens the wallet and approves each payment. Your password still works."
        on={on || asking}
        onChange={change}
      />
      {asking && (
        <>
          <Field
            label="Password"
            error={error}
            value={password}
            onChangeText={setPassword}
            {...secret}
          />
          <Button
            label={busy ? 'Checking…' : 'Turn on'}
            disabled={!password || busy}
            onPress={() => void turnOn()}
          />
        </>
      )}
    </>
  );
}
