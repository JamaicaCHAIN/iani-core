// Making, restoring and unlocking a wallet.

import { useState } from 'preact/hooks';
import { accountFrom, entropyOf, lock, newPhrase, phraseOf, unlock } from '../keys.ts';
import { Field, Page, short } from './parts.tsx';
import { forgetWallet, saveVault, signIn, useStore } from './store.ts';

const MIN_PASSWORD = 8;

export function Welcome() {
  const [step, setStep] = useState<'choose' | 'create' | 'restore'>('choose');
  if (step === 'create') return <Create back={() => setStep('choose')} />;
  if (step === 'restore') return <Restore back={() => setStep('choose')} />;
  return (
    <main class="welcome">
      <img src="./icon.svg" alt="" width="72" height="72" />
      <h1>JamWallet</h1>
      <p>Buy a plate of food, show your code, eat. Your keys stay on this device.</p>
      <button onClick={() => setStep('create')}>Make a new wallet</button>
      <button class="second" onClick={() => setStep('restore')}>
        I have 12 words
      </button>
      <p class="quiet">Test version. Coins here are worth nothing.</p>
    </main>
  );
}

function Words(props: { phrase: string }) {
  return (
    <ol class="words">
      {props.phrase.split(' ').map((word, i) => (
        <li key={i}>{word}</li>
      ))}
    </ol>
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
      <Page title="Check your copy">
        <p>Type these words from the paper you wrote on.</p>
        {asked.map((n, i) => (
          <Field label={`Word ${n + 1}`} key={n}>
            <input
              value={answers[i]}
              autocapitalize="none"
              autocomplete="off"
              spellcheck={false}
              onInput={(e) => {
                const { value } = e.currentTarget;
                setAnswers((all) => all.map((a, j) => (j === i ? value : a)));
              }}
            />
          </Field>
        ))}
        <button disabled={!right} onClick={() => setStep('password')}>
          Continue
        </button>
        <button class="second" onClick={() => setStep('write')}>
          Show the words again
        </button>
      </Page>
    );
  }
  return (
    <Page title="Write these 12 words down">
      <p>
        They are your wallet. If you lose this phone, or its browser clears its data, these words
        are the only way back. Anyone who sees them can take everything.
      </p>
      <Words phrase={phrase} />
      <button onClick={() => setStep('check')}>I wrote them on paper</button>
      <button class="second" onClick={props.back}>
        Cancel
      </button>
    </Page>
  );
}

function Restore(props: { back: () => void }) {
  const [text, setText] = useState('');
  const [entropy, setEntropy] = useState<Uint8Array | null>(null);
  const [error, setError] = useState('');
  if (entropy) return <SetPassword entropy={entropy} />;
  return (
    <Page title="Restore a wallet">
      <Field label="Your 12 words, in order" error={error}>
        <textarea
          rows={4}
          value={text}
          autocapitalize="none"
          autocomplete="off"
          spellcheck={false}
          onInput={(e) => setText(e.currentTarget.value)}
        />
      </Field>
      <button
        disabled={!text.trim()}
        onClick={() => {
          const found = entropyOf(text);
          if (found) setEntropy(found);
          else setError('Those words are not a valid backup. Check the spelling and the order.');
        }}
      >
        Continue
      </button>
      <button class="second" onClick={props.back}>
        Cancel
      </button>
    </Page>
  );
}

function SetPassword(props: { entropy: Uint8Array }) {
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const [busy, setBusy] = useState(false);
  const good = first.length >= MIN_PASSWORD && first === second;
  const save = async () => {
    setBusy(true);
    saveVault(await lock(props.entropy, first), accountFrom(props.entropy));
  };
  return (
    <Page title="Choose a password">
      <p>It locks the wallet on this device. It cannot replace your 12 words.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (good && !busy) void save();
        }}
      >
        <Field label="Password" hint={`At least ${MIN_PASSWORD} characters`}>
          <input
            type="password"
            autocomplete="new-password"
            value={first}
            onInput={(e) => setFirst(e.currentTarget.value)}
          />
        </Field>
        <Field
          label="Same password again"
          error={second && !first.startsWith(second) ? 'The two do not match.' : null}
        >
          <input
            type="password"
            autocomplete="new-password"
            value={second}
            onInput={(e) => setSecond(e.currentTarget.value)}
          />
        </Field>
        <button disabled={!good || busy}>{busy ? 'Locking your keys…' : 'Open my wallet'}</button>
      </form>
    </Page>
  );
}

export function Unlock() {
  const { vault } = useStore();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);
  if (!vault) return null;
  const open = async () => {
    setBusy(true);
    const entropy = await unlock(vault, password);
    if (entropy) return signIn(accountFrom(entropy));
    setBusy(false);
    setError('Wrong password.');
  };
  return (
    <main class="welcome">
      <img src="./icon.svg" alt="" width="72" height="72" />
      <h1>Welcome back</h1>
      <p>
        <code>{short(vault.address)}</code>
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (password && !busy) void open();
        }}
      >
        <Field label="Password" error={error}>
          <input
            type="password"
            autocomplete="current-password"
            value={password}
            onInput={(e) => setPassword(e.currentTarget.value)}
          />
        </Field>
        <button disabled={!password || busy}>{busy ? 'Unlocking…' : 'Unlock'}</button>
      </form>
      {leaving ? (
        <Forget cancel={() => setLeaving(false)} />
      ) : (
        <button class="plain" onClick={() => setLeaving(true)}>
          Forgot it? Restore from your 12 words
        </button>
      )}
    </main>
  );
}

export function Forget(props: { cancel: () => void }) {
  return (
    <section class="notice danger">
      <p>
        This removes the wallet from this device. Without your 12 words, everything in it is gone
        for good.
      </p>
      <button class="danger" onClick={forgetWallet}>
        I have my words, remove it
      </button>
      <button class="second" onClick={props.cancel}>
        Keep it
      </button>
    </section>
  );
}

/** Asks for the password again before showing the backup words. */
export function Backup() {
  const { vault } = useStore();
  const [password, setPassword] = useState('');
  const [phrase, setPhrase] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!vault) return null;
  const show = async () => {
    setBusy(true);
    const entropy = await unlock(vault, password);
    setBusy(false);
    if (!entropy) return setError('Wrong password.');
    setPhrase(phraseOf(entropy));
  };
  return (
    <Page title="Your 12 words" back="#/settings">
      {phrase ? (
        <>
          <p>Anyone who sees these can take everything in this wallet.</p>
          <Words phrase={phrase} />
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (password && !busy) void show();
          }}
        >
          <Field label="Password" error={error}>
            <input
              type="password"
              autocomplete="current-password"
              value={password}
              onInput={(e) => setPassword(e.currentTarget.value)}
            />
          </Field>
          <button disabled={!password || busy}>{busy ? 'Checking…' : 'Show my words'}</button>
        </form>
      )}
    </Page>
  );
}
