import { useState } from 'react';
import { router } from 'expo-router';
import { signOut, useNode as connect } from '@wallet/session';
import { networkName } from '@wallet/words';
import { Forget } from '@/ui/forms';
import { Button, exact, Facts, Field, Screen, Text } from '@/ui/parts';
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
