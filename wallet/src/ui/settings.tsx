import { useState } from 'preact/hooks';
import { Field, networkName, Page } from './parts.tsx';
import { Forget } from './start.tsx';
import { signOut, useNode, useStore } from './store.ts';

const isWeb = (text: string) => {
  try {
    return /^https?:$/.test(new URL(text).protocol);
  } catch {
    return false;
  }
};

export function Settings() {
  const { network, snapshot, nodeUrl } = useStore();
  const [url, setUrl] = useState(nodeUrl);
  const [leaving, setLeaving] = useState(false);
  return (
    <Page title="Settings">
      <dl class="facts">
        <dt>Network</dt>
        <dd>{network ? networkName(network) : 'Not connected'}</dd>
        <dt>Newest block</dt>
        <dd>{snapshot ? `#${snapshot.height}` : '…'}</dd>
      </dl>
      <h2>Node</h2>
      <p class="quiet">
        Your node tells the wallet what is on the chain. Use your own, or one run by someone you
        trust.
      </p>
      <Field label="Address" error={url && !isWeb(url) ? 'Start with http:// or https://' : null}>
        <input
          value={url}
          autocapitalize="none"
          autocomplete="off"
          spellcheck={false}
          inputMode="url"
          onInput={(e) => setUrl(e.currentTarget.value.trim())}
        />
      </Field>
      <button
        class="second"
        disabled={url === nodeUrl || (url !== '' && !isWeb(url))}
        onClick={() => useNode(url)}
      >
        Use this node
      </button>
      <h2>Keys</h2>
      <a class="button second wide" href="#/backup">
        Show my 12 words
      </a>
      <button class="second" onClick={signOut}>
        Lock now
      </button>
      {leaving ? (
        <Forget cancel={() => setLeaving(false)} />
      ) : (
        <button class="plain" onClick={() => setLeaving(true)}>
          Remove wallet from this device
        </button>
      )}
    </Page>
  );
}
