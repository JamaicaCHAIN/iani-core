// Where the phone is. Asked only while the map is on the screen, and never sent
// or saved.

import { LocationManager, useCurrentPosition } from '@maplibre/maplibre-react-native';
import { useMemo } from 'react';
import { spotAt, type Spot } from '@wallet/places';

/** Asks for permission if it is needed. The spot can take a moment to be known. */
export async function askWhere(): Promise<{ allowed: boolean; spot: Spot | null }> {
  try {
    if (!(await LocationManager.requestPermissions())) return { allowed: false, spot: null };
    const found = await LocationManager.getCurrentPosition();
    return { allowed: true, spot: found ? spotAt(found.coords.latitude, found.coords.longitude) : null };
  } catch {
    return { allowed: false, spot: null };
  }
}

export function useWhere(on: boolean): Spot | null {
  const { latitude, longitude } = useCurrentPosition({ enabled: on, minDisplacement: 8 })?.coords ?? {};
  return useMemo(
    () => (on && latitude !== undefined && longitude !== undefined ? spotAt(latitude, longitude) : null),
    [on, latitude, longitude],
  );
}
