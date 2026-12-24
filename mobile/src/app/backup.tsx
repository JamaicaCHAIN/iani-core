import { useState } from 'react';
import { phraseOf, unlock } from '@wallet/keys';
import { explain } from '@wallet/session';
import { Button, Field, Screen, secret, Text } from '@/ui/parts';
import { Words } from '@/ui/words';
import { useWallet } from '@/wallet';

/** Asks for the password again before showing the backup words. */
export default function Backup() {
  const { vault } = useWallet();
  const [password, setPassword] = useState('');
  const [phrase, setPhrase] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!vault) return null;
  const show = async () => {
    setBusy(true);
    try {
      const entropy = await unlock(vault, password);
      if (entropy) setPhrase(phraseOf(entropy));
      else setError('Wrong password.');
    } catch (e) {
      setError(explain(e));
    }
    setBusy(false);
  };
  return (
    <Screen title="Your 12 words" back>
      {phrase ? (
        <>
          <Text>Anyone who sees these can take everything in this wallet.</Text>
          <Words phrase={phrase} />
        </>
      ) : (
        <>
          <Field
            label="Password"
            error={error}
            value={password}
            onChangeText={setPassword}
            {...secret}
          />
          <Button
            label={busy ? 'Checking…' : 'Show my words'}
            disabled={!password || busy}
            onPress={() => void show()}
          />
        </>
      )}
    </Screen>
  );
}
