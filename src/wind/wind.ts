export type WindBandName = 'Calm' | 'Breezy' | 'Strong' | 'Gale';
export interface WindBand {
  name: WindBandName;
  color: string;
}

// Beaufort forces grouped into four bands, by the lowest whole mph of each group.
const BANDS: readonly (WindBand & { fromMph: number })[] = [
  { name: 'Gale', fromMph: 39, color: '#e5407e' },
  { name: 'Strong', fromMph: 25, color: '#cf8a0e' },
  { name: 'Breezy', fromMph: 13, color: '#1fae7a' },
  { name: 'Calm', fromMph: 0, color: '#2a9fd6' },
];

export function windBand(windSpeedMph: number): WindBand {
  const band = BANDS.find(b => Math.round(windSpeedMph) >= b.fromMph) ?? BANDS[BANDS.length - 1]!;
  return { name: band.name, color: band.color };
}

export const WIND_UNITS = ['mph', 'kn', 'km/h', 'm/s'] as const;
export type WindUnit = (typeof WIND_UNITS)[number];

const PER_MPH: Record<WindUnit, number> = { mph: 1, kn: 0.868976, 'km/h': 1.609344, 'm/s': 0.44704 };

export function convertWind(mph: number, unit: WindUnit): number {
  return mph * PER_MPH[unit];
}

export function formatWind(mph: number, unit: WindUnit): string {
  return String(Math.round(convertWind(mph, unit)));
}

const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

/** The 16-point compass name for a Wind Direction, which is where the wind blows from. */
export function compassPoint(degrees: number): string {
  return POINTS[Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16]!;
}

export const isWindUnit = (value: unknown): value is WindUnit => WIND_UNITS.includes(value as WindUnit);
