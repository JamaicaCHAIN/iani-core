// The one place anything gets signed. It always names the network, the action,
// the amounts, the fee and who pays it.

import { useEffect, useRef, useState } from 'preact/hooks';
import { formatIani } from '../amount.ts';
import type { Ask } from '../asks.ts';
import { go, networkName } from './parts.tsx';
import { explain, quoteFee, send, set, useStore } from './store.ts';

export function Approve({ ask }: { ask: Ask }) {
  const { network, snapshot } = useStore();
  const [fee, setFee] = useState<bigint | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
    // Start at the top, not at the button, so what is being signed is in view.
    title.current?.focus();
    let gone = false;
    quoteFee(ask).then(
      (quote) => gone || setFee(quote),
      (e) => gone || setError(explain(e)),
    );
    return () => {
      gone = true;
    };
  }, []);

  // An order shown as a code sends nothing, so it needs no IANI.
  const sends = ask.call instanceof Uint8Array;
  // At least one unit must stay behind. An account at exactly zero is
  // forgotten, along with the counter that stops old transactions replaying.
  const short =
    sends && fee !== null && snapshot && ask.cost + fee >= snapshot.balance
      ? `You need a little more than ${formatIani(ask.cost + fee)} and have ${formatIani(snapshot.balance)}.`
      : '';

  const approve = async () => {
    setBusy(true);
    setError('');
    try {
      const hash = await send(ask);
      set({ ask: null });
      go('#' + ask.next(hash));
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  };

  const rows: [string, string][] = [
    ...ask.rows,
    sends
      ? ['Fee, paid by you', fee === null ? '…' : formatIani(fee)]
      : ['Fee', 'Comes out of the IANI locked behind it'],
    ['Network', network ? networkName(network) : '…'],
  ];
  return (
    <dialog
      ref={dialog}
      class="sheet"
      aria-labelledby="ask"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) set({ ask: null });
      }}
    >
      <h2 id="ask" ref={title} tabIndex={-1}>{ask.title}</h2>
      <dl class="facts">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {ask.note && <p class="notice">{ask.note}</p>}
      {(error || short) && (
        <p class="notice danger" role="alert">
          {error || short}
        </p>
      )}
      <button disabled={busy || fee === null || !!short} onClick={() => void approve()}>
        {busy ? 'Sending…' : ask.button}
      </button>
      <button class="second" disabled={busy} onClick={() => set({ ask: null })}>
        Cancel
      </button>
    </dialog>
  );
}
