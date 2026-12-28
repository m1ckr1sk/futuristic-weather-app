import type { Place } from './types';

// A box around the UK: generous enough for Shetland and the Scilly Isles.
const UK = { south: 49.8, north: 60.9, west: -8.7, east: 1.8 };

const round = (degrees: number) => Math.round(degrees * 1000) / 1000;
const hemisphere = (degrees: number, positive: string, negative: string) =>
  `${Math.abs(degrees).toFixed(2)}°${degrees < 0 ? negative : positive}`;

/** The Place at a position from the browser, or null outside the UK. Rounded to about 100 m. */
export function placeAt(latitude: number, longitude: number): Place | null {
  if (latitude < UK.south || latitude > UK.north || longitude < UK.west || longitude > UK.east) return null;
  return {
    name: 'Your location',
    region: `${hemisphere(latitude, 'N', 'S')}, ${hemisphere(longitude, 'E', 'W')}`,
    latitude: round(latitude),
    longitude: round(longitude),
  };
}
