// Where the phone is. Asked only while the map is on the screen, and never sent
// or saved.

import { useEffect, useMemo, useState } from 'react';
import * as Location from 'expo-location';
import { spotAt, type Spot } from '@wallet/places';

export interface Where {
  allowed: boolean;
  /** Null when the phone can't tell, for example with location switched off. */
  spot: Spot | null;
}

/** Asks for permission if it is needed, then waits for the phone to work it out. */
export async function askWhere(): Promise<Where> {
  let allowed = false;
  try {
    allowed = (await Location.requestForegroundPermissionsAsync()).granted;
    if (!allowed) return { allowed, spot: null };
    const { coords } =
      (await Location.getLastKnownPositionAsync({ maxAge: 30_000, requiredAccuracy: 50 })) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }));
    return { allowed, spot: spotAt(coords.latitude, coords.longitude) };
  } catch {
    return { allowed, spot: null };
  }
}

export function useWhere(on: boolean): Spot | null {
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  useEffect(() => {
    if (!on) return;
    let left = false;
    let watching: Location.LocationSubscription | undefined;
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 8 },
      (found) => setCoords(found.coords),
    ).then(
      (watch) => (left ? watch.remove() : (watching = watch)),
      () => setCoords(null),
    );
    return () => {
      left = true;
      watching?.remove();
    };
  }, [on]);
  const { latitude, longitude } = coords ?? {};
  return useMemo(
    () => (on && latitude !== undefined && longitude !== undefined ? spotAt(latitude, longitude) : null),
    [on, latitude, longitude],
  );
}
