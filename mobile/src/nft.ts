// The NFT used as a picture. Its image is fetched once and kept on this phone.

import { useSyncExternalStore } from 'react';
import { findNft, nftIn, webLink, type Nft } from '@wallet/solana';
import * as session from '@wallet/session';
import { storage } from '@/device/storage';

export interface Picture {
  id: string;
  name: string;
  owner: string;
  /** The image itself, as a data link. */
  image: string;
  /** When Solana last confirmed the owner, in milliseconds since 1970. */
  checked: number;
}

const KEY = 'jamwallet.picture';
const MAX = 5_000_000;
const DAY = 24 * 60 * 60_000;
let current: Picture | null | undefined;
const watchers = new Set<() => void>();

function read(): Picture | null {
  if (current === undefined) {
    try {
      current = JSON.parse(storage.get(KEY) ?? 'null') as Picture | null;
    } catch {
      current = null;
    }
  }
  return current;
}

export function savePicture(picture: Picture | null) {
  current = picture;
  if (picture) storage.set(KEY, JSON.stringify(picture));
  else storage.remove(KEY);
  watchers.forEach((w) => w());
}

const watch = (w: () => void) => {
  watchers.add(w);
  return () => void watchers.delete(w);
};
export const usePicture = () => useSyncExternalStore(watch, read, read);

const asDataLink = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

async function imageOf(nft: Nft): Promise<string> {
  try {
    const signal = AbortSignal.timeout(30_000);
    const details = await (await fetch(webLink(nft.details)!, { signal })).json();
    const response = await fetch(webLink(details.image)!, { signal });
    const blob = await response.blob();
    const image = response.ok && blob.size <= MAX ? await asDataLink(blob) : '';
    if (/^data:image\/(png|jpeg|webp|gif)[;,]/.test(image)) return image;
  } catch {
    // Said below.
  }
  throw new Error(`Found ${nft.name}, but its picture didn't load. Try again.`);
}

/** Looks up a pasted link or address, and loads the picture. */
export async function lookUp(text: string): Promise<Picture> {
  const id = nftIn(text);
  if (!id) throw new Error("That isn't a link to a Solana NFT.");
  const nft = await findNft(session.get().nodeUrl, id);
  return { id, name: nft.name, owner: nft.owner, image: await imageOf(nft), checked: Date.now() };
}

/** Stops using the NFT once it has a new owner. Says whether it did. Asks at
 *  most once a day, because the lookup service limits how often it answers. */
export async function checkOwner(picture: Picture): Promise<boolean> {
  const since = Date.now() - (picture.checked ?? 0);
  if (since >= 0 && since < DAY) return false;
  const nft = await findNft(session.get().nodeUrl, picture.id).catch(() => null);
  if (!nft || read()?.id !== picture.id) return false;
  if (nft.owner === picture.owner) {
    savePicture({ ...picture, checked: Date.now() });
    return false;
  }
  savePicture(null);
  return true;
}
