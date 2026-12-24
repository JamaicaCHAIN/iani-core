/** Atomic units in one IANI. */
export const IANI = 100_000_000n;

/** Reads an amount like 12 or 0.5 exactly. Returns null if it isn't one. */
export function parseIani(text: string): bigint | null {
  const match = /^(\d{1,12})(?:\.(\d{1,8}))?$/.exec(text.trim());
  if (!match) return null;
  return BigInt(match[1]!) * IANI + BigInt((match[2] ?? '').padEnd(8, '0'));
}

export function formatIani(atomic: bigint): string {
  const part = (atomic % IANI).toString().padStart(8, '0').replace(/0+$/, '');
  const whole = (atomic / IANI).toString().replace(/\B(?=(\d{3})+$)/g, ',');
  return `${whole}${part && '.' + part} IANI`;
}

/** A whole number of units, at least one. */
export function parseUnits(text: string): bigint | null {
  return /^\d{1,18}$/.test(text.trim()) && BigInt(text) > 0n ? BigInt(text) : null;
}
