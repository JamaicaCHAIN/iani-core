import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import encodeQR from 'qr';
import { formatJmc } from '../amount.ts';
import { lockedPerUnit, type Listing, type Network } from '../chain/node.ts';
import { toAddress } from '../keys.ts';
import { write, type Link } from '../links.ts';

export const go = (hash: string) => {
  location.hash = hash;
};

export const short = (address: string) => `${address.slice(0, 6)}…${address.slice(-6)}`;
export const who = (id: Uint8Array) => short(toAddress(id));
export const same = (a: Uint8Array, b: Uint8Array) => a.every((x, i) => x === b[i]);

/** Networks this wallet can name. Coins on all of them are worth nothing. */
const NAMES: Record<string, string> = {
  '0xa02dfa2e9572348bb29af3f31834b902af78ebb121ab43b3204c09b9b7510f07': 'JamaicaCHAIN Lab (test)',
};

export function networkName(network: Network): string {
  return NAMES[network.genesis] ?? `Unlisted network ${network.genesis.slice(0, 10)}…`;
}

/** Blocks as rough time, because nobody plans lunch in blocks. */
export function span(blocks: number, spacing: number): string {
  const minutes = (blocks * spacing) / 60;
  if (minutes < 1) return 'under a minute';
  const [n, unit] =
    minutes < 90
      ? [minutes, 'minute']
      : minutes < 60 * 36
        ? [minutes / 60, 'hour']
        : [minutes / 60 / 24, 'day'];
  const whole = Math.round(n);
  return `about ${whole} ${unit}${whole === 1 ? '' : 's'}`;
}

export function expiry(listing: Listing, height: number, spacing: number): string {
  const left = listing.expiresAt - height;
  return left < 0 ? 'Expired' : `${span(left + 1, spacing)} left`;
}

export function Page(props: { title: string; back?: string; children: ComponentChildren }) {
  return (
    <main>
      <header class="page">
        {props.back && (
          <a class="back" href={props.back} aria-label="Back">
            ‹
          </a>
        )}
        <h1>{props.title}</h1>
      </header>
      {props.children}
    </main>
  );
}

/** One goods token, drawn as the meal ticket it stands for. The stub shows the
 *  part a buyer can rely on: the JMC locked behind each unit. */
export function Ticket(props: {
  listing: Listing;
  height: number;
  spacing: number;
  units?: bigint;
  href?: string;
  children?: ComponentChildren;
}) {
  const { listing, height, spacing, units } = props;
  const body = (
    <>
      <div class="ticket-main">
        <div class="ticket-top">
          <span class="symbol">{listing.symbol}</span>
          {units !== undefined && <span class="units">× {units.toString()}</span>}
        </div>
        <p class="promise">{listing.redeemsFor}</p>
        <p class="quiet">
          Sold by <code>{who(listing.seller)}</code>
        </p>
      </div>
      <div class="stub">
        <div>
          <span class="label">Price</span>
          <strong>{formatJmc(listing.price)}</strong>
        </div>
        <div>
          <span class="label">Locked each</span>
          <strong>{formatJmc(lockedPerUnit(listing))}</strong>
        </div>
        <div>
          <span class="label">Expires</span>
          <strong>{expiry(listing, height, spacing)}</strong>
        </div>
      </div>
    </>
  );
  return (
    <article class={`ticket${listing.expiresAt < height ? ' expired' : ''}`}>
      {props.href ? (
        <a class="ticket-link" href={props.href}>
          {body}
        </a>
      ) : (
        body
      )}
      {props.children && <div class="ticket-actions">{props.children}</div>}
    </article>
  );
}

export function QrCode(props: { link: Link; label: string }) {
  const url = location.href.split('#')[0] + write(props.link);
  const image = useMemo(
    () => 'data:image/svg+xml,' + encodeURIComponent(encodeQR(url, 'svg', { ecc: 'medium' })),
    [url],
  );
  return <img class="qr" src={image} alt={props.label} data-link={url} />;
}

export function Copy(props: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(timer);
  }, [done]);
  // Browsers only offer the clipboard on a secure page.
  if (!navigator.clipboard) return null;
  return (
    <button
      class="plain"
      onClick={() =>
        void navigator.clipboard.writeText(props.text).then(
          () => setDone(true),
          () => undefined,
        )
      }
    >
      {done ? 'Copied' : props.label}
    </button>
  );
}

export function Field(props: {
  label: string;
  hint?: string;
  error?: string | null;
  children: ComponentChildren;
}) {
  return (
    <label class="field">
      <span>{props.label}</span>
      {props.children}
      {props.error ? (
        <small class="bad">{props.error}</small>
      ) : (
        props.hint && <small>{props.hint}</small>
      )}
    </label>
  );
}

/** Seconds since 1970, ticking once a second. */
export function useClock(): number {
  const read = () => Math.floor(Date.now() / 1000);
  const [now, setNow] = useState(read);
  useEffect(() => {
    const timer = setInterval(() => setNow(read()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
