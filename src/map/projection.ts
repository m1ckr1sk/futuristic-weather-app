// A flat projection scaled for the UK's latitude. scripts/uk-outline.mjs uses the
// same constants to draw the coastline, so a projected Place lines up with it.
const LAT0 = 54.5;
const K = Math.cos((LAT0 * Math.PI) / 180);
const WEST = -8.7;
const NORTH = 61.0;
const SCALE = 40;

export function projectUk(latitude: number, longitude: number): { x: number; y: number } {
  return { x: (longitude - WEST) * K * SCALE, y: (NORTH - latitude) * SCALE };
}
