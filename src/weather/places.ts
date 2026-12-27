import type { Place } from './types';

export const SOUTHAMPTON: Place = { name: 'Southampton', region: 'England', latitude: 50.904, longitude: -1.404 };

export const isPlace = (value: unknown): value is Place => {
  const p = value as Place | null;
  return (
    typeof p?.name === 'string' &&
    typeof p.region === 'string' &&
    Number.isFinite(p.latitude) &&
    Number.isFinite(p.longitude)
  );
};
