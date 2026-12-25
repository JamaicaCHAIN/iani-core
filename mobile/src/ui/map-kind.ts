import type { ReactElement, Ref } from 'react';
import type { Spot } from '@wallet/places';

export interface MapView {
  spot: Spot;
  zoom: number;
}
export interface MapHandle {
  /** Flies there and leans the view back, as if standing in the street. */
  go(view: MapView): void;
}
/** Something that stands on the map with its foot on the spot. */
export interface Pin {
  key: string;
  spot: Spot;
  view: ReactElement;
}
export interface MapProps {
  start: MapView;
  pins: Pin[];
  /** Straight down, for choosing a spot exactly. */
  flat?: boolean;
  onMoved: (view: MapView) => void;
  onFail: () => void;
  ref?: Ref<MapHandle>;
}
