/** Atomic units in one IANI. */
export const IANI = 100_000_000n;
/** Atomic units in one iyah, the name for small amounts. 1 IANI is 1,000 iyah. */
export const IYAH = 100_000n;

/** Reads an amount like 12 or 0.5 exactly. Returns null if it isn't one. */
export function parseIani(text: string): bigint | null {
  const match = /^(\d{1,12})(?:\.(\d{1,8}))?$/.exec(text.trim());
  if (!match) return null;
  return BigInt(match[1]!) * IANI + BigInt((match[2] ?? '').padEnd(8, '0'));
}

function write(atomic: bigint, unit: bigint, name: string): string {
  const places = unit.toString().length - 1;
  const part = (atomic % unit).toString().padStart(places, '0').replace(/0+$/, '');
  const whole = (atomic / unit).toString().replace(/\B(?=(\d{3})+$)/g, ',');
  return `${whole}${part && '.' + part} ${name}`;
}

const small = (atomic: bigint) => atomic > 0n && atomic < IANI;

/** Less than 1 IANI is written in iyah. */
export function formatIani(atomic: bigint): string {
  return small(atomic) ? write(atomic, IYAH, 'iyah') : write(atomic, IANI, 'IANI');
}

/** Small amounts in both units, for wherever someone types or approves one. */
export function formatBoth(atomic: bigint): string {
  return small(atomic) ? `${formatIani(atomic)} (${write(atomic, IANI, 'IANI')})` : formatIani(atomic);
}

/** A whole number of units, at least one. */
export function parseUnits(text: string): bigint | null {
  return /^\d{1,18}$/.test(text.trim()) && BigInt(text) > 0n ? BigInt(text) : null;
}
