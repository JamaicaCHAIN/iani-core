// The map itself, drawn on the phone from files inside the app.

import { useImperativeHandle, useMemo, useRef } from 'react';
import { Camera, Map as Drawn, Marker, type CameraRef } from '@maplibre/maplibre-react-native';
import type { MapProps } from './map-kind';
import { mapStyle } from './map-style';

const FILES = 'asset://map';

export function Map({ start, pins, flat, onMoved, onFail, ref }: MapProps) {
  const camera = useRef<CameraRef>(null);
  const style = useMemo(() => mapStyle(FILES, `pmtiles://${FILES}`), []);
  useImperativeHandle(ref, () => ({
    go: ({ spot, zoom }) =>
      camera.current?.flyTo({
        center: [spot.lon, spot.lat],
        zoom,
        pitch: flat ? 0 : 55,
        duration: 1400,
      }),
  }));
  return (
    <Drawn
      style={{ flex: 1 }}
      mapStyle={style}
      logo={false}
      attribution={false}
      compass={false}
      touchPitch={!flat}
      touchRotate={!flat}
      onRegionDidChange={({ nativeEvent: { center, zoom } }) =>
        onMoved({ spot: { lon: center[0], lat: center[1] }, zoom })
      }
      onDidFailLoadingMap={onFail}
    >
      <Camera
        ref={camera}
        initialViewState={{ center: [start.spot.lon, start.spot.lat], zoom: start.zoom }}
        minZoom={2}
        maxZoom={18.5}
      />
      {pins.map((pin) => (
        <Marker key={pin.key} id={pin.key} lngLat={[pin.spot.lon, pin.spot.lat]} anchor="bottom">
          {pin.view}
        </Marker>
      ))}
    </Drawn>
  );
}
