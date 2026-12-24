import { get } from '@wallet/session';
import { later, screenFor } from '@/codes';

/** Links from outside only ever open a screen. Signing always asks first. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  const screen = screenFor(path);
  if (!screen) return '/';
  if (get().account) return screen as string;
  later(screen);
  return '/';
}
