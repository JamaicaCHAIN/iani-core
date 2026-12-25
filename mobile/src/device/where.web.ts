// Only for looking at the screens in a browser while working on them.

import { useMemo, useState } from 'react';
import type { Spot } from '@wallet/places';

const HERE: Spot = { lat: 18.0104, lon: -76.7975 };
export const askWhere = async () => ({ allowed: true, spot: HERE });
export function useWhere(on: boolean): Spot | null {
  const [here] = useState(HERE);
  return useMemo(() => (on ? here : null), [on, here]);
}
