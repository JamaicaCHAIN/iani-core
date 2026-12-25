// The browser preview has no keystore, so it always uses the password.

export const isAsking = () => false;
export const canUse = () => false;
export const isOn = () => false;
export async function turnOn(_entropy: Uint8Array) {}
export async function turnOff() {}
export const ask = async (_reason: string): Promise<Uint8Array | null> => null;
