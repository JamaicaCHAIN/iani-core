// Turns what a QR code or a tapped link says into a screen of this app.

import type { Href } from 'expo-router';
import { read, write, type Link } from '@wallet/links';

export const textOf = (link: Link) => `jamwallet://open${write(link)}`;

/** Null if it is not a LIGNUM code. */
export function screenFor(text: string): Href | null {
  const link = read(text);
  switch (link?.page) {
    case 'goods':
      return `/goods/${link.id}` as Href;
    case 'pay':
      return `/pay?to=${link.to}` as Href;
    case 'check':
      return `/check/${link.order}?code=${encodeURIComponent(text)}` as Href;
    case 'shop':
      return `/card?code=${encodeURIComponent(write(link))}` as Href;
    default:
      return null;
  }
}

let waiting: Href | null = null;

/** A link tapped while the wallet was locked, opened after unlocking. */
export const later = (screen: Href) => void (waiting = screen);
export function takeWaiting(): Href | null {
  const screen = waiting;
  waiting = null;
  return screen;
}
