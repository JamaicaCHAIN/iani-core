// Only for looking at the screens in a browser while working on them. Beside the
// exported page, serve mobile/map at /map and node_modules/maplibre-gl/dist at /maplibre.

import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as maplibregl from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import type { MapProps } from './map-kind';
import { mapStyle } from './map-style';

maplibregl.setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');
maplibregl.addProtocol('pmtiles', new Protocol().tile);

export function Map({ start, pins, flat, onMoved, ref }: MapProps) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const moved = useRef(onMoved);
  moved.current = onMoved;
  const [homes, setHomes] = useState<Record<string, HTMLElement>>({});
  useEffect(() => {
    const files = `${location.origin}/map`;
    const drawn = new maplibregl.Map({
      container: box.current!,
      style: mapStyle(files, `pmtiles://${files}`) as maplibregl.StyleSpecification,
      center: [start.spot.lon, start.spot.lat],
      zoom: start.zoom,
      attributionControl: false,
    });
    drawn.on('moveend', () => {
      const { lat, lng: lon } = drawn.getCenter();
      moved.current({ spot: { lat, lon }, zoom: drawn.getZoom() });
    });
    map.current = drawn;
    return () => drawn.remove();
    // Where it starts matters only once.
  }, []);
  const names = pins.map((pin) => pin.key).join();
  useEffect(() => {
    const markers = pins.map((pin) => {
      const element = document.createElement('div');
      // All of the library's style sheet that this needs.
      Object.assign(element.style, { position: 'absolute', top: '0', left: '0' });
      new maplibregl.Marker({ element, anchor: 'bottom' })
        .setLngLat([pin.spot.lon, pin.spot.lat])
        .addTo(map.current!);
      return [pin.key, element] as const;
    });
    setHomes(Object.fromEntries(markers));
    return () => markers.forEach(([, element]) => element.remove());
  }, [names]);
  useImperativeHandle(ref, () => ({
    go: ({ spot, zoom }) =>
      void map.current?.flyTo({ center: [spot.lon, spot.lat], zoom, pitch: flat ? 0 : 55, duration: 1400 }),
  }));
  return (
    <div ref={box} style={{ flex: 1, position: 'relative' }}>
      {pins.map((pin) => homes[pin.key] && createPortal(pin.view, homes[pin.key]!, pin.key))}
    </div>
  );
}
