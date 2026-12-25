// Reads one NFT from Solana, so it can be used as a profile picture. Only the
// Metaplex Core kind, which keeps the owner, name and details link in a single
// account. Nothing here signs anything or moves an NFT.

import { base58, base64 } from '@scure/base';

const CORE = 'CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d';

export interface Nft {
  id: string;
  name: string;
  owner: string;
  /** Where its details are, picture included. */
  details: string;
}

const isId = (text: string) => {
  try {
    return base58.decode(text).length === 32;
  } catch {
    return false;
  }
};

/** Finds the NFT's address in a link from Solscan or another explorer. */
export function nftIn(text: string): string | null {
  return text.split(/[^1-9A-HJ-NP-Za-km-z]+/).find((part) => part.length >= 32 && isId(part)) ?? null;
}

/** A Core account: kind, owner, who may change it, name, details link. */
export function readNft(id: string, data: Uint8Array): Nft | null {
  if (data[0] !== 1 || data.length < 34) return null;
  // The last two kinds of authority are followed by an address.
  const authority = data[33]!;
  if (authority > 2) return null;
  let at = authority === 0 ? 34 : 66;
  const text = () => {
    if (at + 4 > data.length) return null;
    const size = new DataView(data.buffer, data.byteOffset).getUint32(at, true);
    at += 4 + size;
    return at > data.length ? null : new TextDecoder().decode(data.subarray(at - size, at));
  };
  const name = text();
  const details = text();
  return name === null || details === null
    ? null
    : { id, name, owner: base58.encode(data.subarray(1, 33)), details };
}

/** Where a picture or its details can be fetched. Only encrypted links. */
export function webLink(link: string): string | null {
  const url = link.replace(/^ipfs:\/\/(ipfs\/)?/, 'https://ipfs.io/ipfs/');
  return url.startsWith('https://') ? url : null;
}

/** Asks through the wallet's own server, which holds the key for the service. */
export async function findNft(nodeUrl: string, id: string): Promise<Nft> {
  let response: Response;
  try {
    response = await fetch(new URL('/solana', nodeUrl).href, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getAccountInfo',
        params: [id, { encoding: 'base64' }],
      }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error("Can't reach Solana right now. Try again.");
  }
  if (response.status === 503) throw new Error('This server is not set up to look up Solana NFTs.');
  const answer = response.ok ? await response.json().catch(() => null) : null;
  if (!answer?.result) throw new Error("Can't reach Solana right now. Try again.");
  const account = answer.result.value;
  if (!account) throw new Error('No NFT found at that address.');
  const nft = account.owner === CORE ? readNft(id, base64.decode(account.data[0])) : null;
  if (!nft) throw new Error("That isn't an NFT LIGNUM can read. Only Metaplex Core NFTs work so far.");
  return nft;
}
