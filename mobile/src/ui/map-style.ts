// How the map looks. Everything it draws ships inside the app: tools/make-map.py
// makes the files. No tile, font or picture is fetched from anywhere.

import type { StyleSpecification } from '@maplibre/maplibre-react-native';
import type { Spot } from '@wallet/places';
import { color } from './theme';

export const land = '#0d3022';
const sea = '#0b3145';
const green = '#14442e';
const road = '#256b4c';
const edge = '#3f9c72';

/** The countries whose streets are in the app: west, south, east, north. */
const STREETS = [
  [-78.55, 17.6, -76.05, 18.65], // Jamaica
  [-74.6, 17.9, -71.6, 20.2], // Haiti
] as const;
export const hasStreets = ({ lat, lon }: Spot) =>
  STREETS.some(([w, s, e, n]) => lon >= w && lon <= e && lat >= s && lat <= n);

/** Said when the phone can't tell where it is. */
export const LOST =
  "LIGNUM can't tell where you are. Check that location is on, and allowed for LIGNUM in your phone's settings.";

/** Where the map opens before it knows better: all of Jamaica. */
export const START = { spot: { lat: 18.12, lon: -77.3 }, zoom: 6.7 };
/** Close enough to walk by. */
export const STREET_ZOOM = 15.5;

const width = (at11: number, at18: number) =>
  ['interpolate', ['exponential', 1.6], ['zoom'], 11, at11, 18, at18] as never;
/** Bigger roads are wider. `extra` leaves room for an edge. */
const wide = (extra: number) =>
  [
    'interpolate',
    ['exponential', 1.6],
    ['zoom'],
    6,
    ['match', ['get', 'rank'], [1, 2], 0.8 + extra / 4, 0.4],
    11,
    ['match', ['get', 'rank'], 1, 3 + extra, 2, 2.4 + extra, [3, 4], 1.4 + extra, 0.6],
    18,
    ['match', ['get', 'rank'], 1, 46 + extra, 2, 38 + extra, [3, 4], 32 + extra, 5, 24 + extra, 6, 13, 5],
  ] as never;

/** `files` is where the app keeps map/. `tiles` is the same with the scheme for map archives. */
export function mapStyle(files: string, tiles: string): StyleSpecification {
  // Lowest first, where there is no room for every name.
  const first = { 'symbol-sort-key': ['get', 'order'] as never };
  const label = (size: number, tint: string, order = {}) => ({
    layout: { ...order, 'text-field': ['get', 'name'] as never, 'text-font': ['Bold'], 'text-size': size, 'text-max-width': 8 },
    paint: { 'text-color': tint, 'text-halo-color': color.night, 'text-halo-width': 1.4 },
  });
  return {
    version: 8,
    glyphs: `${files}/glyphs/{fontstack}/{range}.pbf`,
    sources: {
      world: { type: 'vector', url: `${tiles}/world.pmtiles` },
      streets: { type: 'vector', url: `${tiles}/streets.pmtiles` },
    },
    layers: [
      { id: 'sea', type: 'background', paint: { 'background-color': sea } },
      { id: 'countries', type: 'fill', source: 'world', 'source-layer': 'country', filter: ['!', ['has', 'fine']], paint: { 'fill-color': land } },
      { id: 'countries-far', type: 'fill', source: 'world', 'source-layer': 'country', maxzoom: 6, filter: ['has', 'fine'], paint: { 'fill-color': land } },
      { id: 'borders', type: 'line', source: 'world', 'source-layer': 'country', maxzoom: 9, paint: { 'line-color': road, 'line-width': 0.7 } },
      { id: 'land', type: 'fill', source: 'streets', 'source-layer': 'land', paint: { 'fill-color': land } },
      { id: 'green', type: 'fill', source: 'streets', 'source-layer': 'green', paint: { 'fill-color': green } },
      { id: 'sand', type: 'fill', source: 'streets', 'source-layer': 'sand', paint: { 'fill-color': '#6b6a3a' } },
      { id: 'water', type: 'fill', source: 'streets', 'source-layer': 'water', paint: { 'fill-color': sea } },
      { id: 'river', type: 'line', source: 'streets', 'source-layer': 'river', paint: { 'line-color': sea, 'line-width': width(1, 9) } },
      { id: 'road-edge', type: 'line', source: 'streets', 'source-layer': 'road', minzoom: 12, filter: ['<', ['get', 'rank'], 6], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': edge, 'line-width': wide(3) } },
      { id: 'road', type: 'line', source: 'streets', 'source-layer': 'road', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': road, 'line-width': wide(0) } },
      {
        id: 'road-name',
        type: 'symbol',
        source: 'streets',
        'source-layer': 'road',
        minzoom: 14.5,
        filter: ['has', 'name'],
        layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': ['Medium'], 'text-size': 13 },
        paint: { 'text-color': '#b9dcca', 'text-halo-color': land, 'text-halo-width': 1.4 },
      },
      { id: 'village', type: 'symbol', source: 'streets', 'source-layer': 'place', filter: ['>', ['get', 'rank'], 2], ...label(13, '#b9dcca', first) },
      { id: 'town', type: 'symbol', source: 'streets', 'source-layer': 'place', maxzoom: 15, filter: ['<=', ['get', 'rank'], 2], ...label(15, color.ink, first) },
      { id: 'country-name', type: 'symbol', source: 'world', 'source-layer': 'name', minzoom: 3, maxzoom: 7, ...label(14, color.soft) },
    ],
  };
}
