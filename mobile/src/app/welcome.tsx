// Making or restoring a wallet.

import { useState } from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { accountFrom, entropyOf, lock, newPhrase } from '@wallet/keys';
import { explain, saveVault } from '@wallet/session';
import * as fingerprint from '@/device/fingerprint';
import { Button, exact, Field, Notice, Screen, secret, Text, Toggle } from '@/ui/parts';
import { Words } from '@/ui/words';

const MIN_PASSWORD = 8;

export default function Welcome() {
  const inset = useSafeAreaInsets();
  const [step, setStep] = useState<'choose' | 'create' | 'restore'>('choose');
  if (step === 'create') return <Create back={() => setStep('choose')} />;
  if (step === 'restore') return <Restore back={() => setStep('choose')} />;
  return (
    <View style={{ flex: 1, padding: 24, paddingBottom: inset.bottom + 24, gap: 12 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Image
          source={require('../../assets/icon.png')}
          style={{ width: 112, height: 112, borderRadius: 28 }}
        />
        <Text kind="title" accessibilityRole="header" style={{ fontSize: 34, lineHeight: 42 }}>
          LIGNUM
        </Text>
        <Text kind="soft" style={{ textAlign: 'center', fontSize: 17, lineHeight: 24 }}>
          Buy a plate of food, show your code, eat. Your keys stay on this phone.
        </Text>
      </View>
      <Button label="Make a new wallet" onPress={() => setStep('create')} />
      <Button kind="second" label="I have 12 words" onPress={() => setStep('restore')} />
      <Text kind="label" style={{ textAlign: 'center' }}>
        Test version. Coins here are worth nothing.
      </Text>
    </View>
  );
}

const pickThree = () => {
  const picks = new Set<number>();
  while (picks.size < 3) picks.add(crypto.getRandomValues(new Uint8Array(1))[0]! % 12);
  return [...picks].sort((a, b) => a - b);
};

function Create(props: { back: () => void }) {
  const [phrase] = useState(newPhrase);
  const [asked] = useState(pickThree);
  const [answers, setAnswers] = useState(['', '', '']);
  const [step, setStep] = useState<'write' | 'check' | 'password'>('write');
  const words = phrase.split(' ');
  const right = asked.every((n, i) => answers[i]!.trim().toLowerCase() === words[n]);

  if (step === 'password') return <SetPassword entropy={entropyOf(phrase)!} />;
  if (step === 'check') {
    return (
      <Screen title="Check your copy" key="check">
        <Text>Type these words from the paper you wrote on.</Text>
        {asked.map((n, i) => (
          <Field
            key={n}
            label={`Word ${n + 1}`}
            value={answers[i]}
            onChangeText={(text) => setAnswers((all) => all.map((a, j) => (j === i ? text : a)))}
            {...exact}
          />
        ))}
        <Button label="Continue" disabled={!right} onPress={() => setStep('password')} />
        <Button kind="second" label="Show the words again" onPress={() => setStep('write')} />
      </Screen>
    );
  }
  return (
    <Screen title="Write these 12 words down" key="write">
      <Text>
        They are your wallet. If you lose this phone or remove the app, these words are the only way
        back. Anyone who sees them can take everything.
      </Text>
      <Words phrase={phrase} />
      <Button label="I wrote them on paper" onPress={() => setStep('check')} />
      <Button kind="second" label="Cancel" onPress={props.back} />
    </Screen>
  );
}

function Restore(props: { back: () => void }) {
  const [text, setText] = useState('');
  const [entropy, setEntropy] = useState<Uint8Array | null>(null);
  const [error, setError] = useState('');
  if (entropy) return <SetPassword entropy={entropy} />;
  return (
    <Screen title="Restore a wallet">
      <Field
        label="Your 12 words, in order"
        error={error}
        value={text}
        onChangeText={setText}
        multiline
        style={{ minHeight: 120, textAlignVertical: 'top' }}
        {...exact}
      />
      <Button
        label="Continue"
        disabled={!text.trim()}
        onPress={() => {
          const found = entropyOf(text);
          if (found) setEntropy(found);
          else setError('Those words are not a valid backup. Check the spelling and the order.');
        }}
      />
      <Button kind="second" label="Cancel" onPress={props.back} />
    </Screen>
  );
}

function SetPassword(props: { entropy: Uint8Array }) {
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [byFinger, setByFinger] = useState(fingerprint.canUse);
  const good = first.length >= MIN_PASSWORD && first === second;
  const save = async () => {
    setBusy(true);
    try {
      const vault = await lock(props.entropy, first);
      // If they cancel the prompt, the password still opens the wallet.
      if (byFinger) await fingerprint.turnOn(props.entropy).catch(() => undefined);
      saveVault(vault, accountFrom(props.entropy));
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  };
  return (
    <Screen title="Choose a password" key="password">
      <Text>It locks the wallet on this phone. It cannot replace your 12 words.</Text>
      <Field
        label="Password"
        hint={`At least ${MIN_PASSWORD} characters`}
        value={first}
        onChangeText={setFirst}
        {...secret}
      />
      <Field
        label="Same password again"
        error={second && !first.startsWith(second) ? 'The two do not match.' : null}
        value={second}
        onChangeText={setSecond}
        {...secret}
      />
      {fingerprint.canUse() && (
        <Toggle
          title="Fingerprint or face"
          detail="Use it to open the wallet and approve payments. Your password still works."
          on={byFinger}
          onChange={setByFinger}
        />
      )}
      {error !== '' && <Notice tone="bad">{error}</Notice>}
      <Button
        label={busy ? 'Locking your keys…' : 'Open my wallet'}
        disabled={!good || busy}
        onPress={() => void save()}
      />
    </Screen>
  );
}
