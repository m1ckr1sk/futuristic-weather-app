import type { Forecast, Place } from './types';

/** Change the version whenever the shape of Forecast changes, so old saved ones are ignored. */
const KEY = 'forecasts-v2';
/** How many Places' forecasts to keep. */
const KEEP = 5;
/** Older than this, a saved forecast is too stale to show as the weather now. */
const TOO_OLD_MS = 3 * 60 * 60_000;

interface Saved {
  place: string;
  forecast: Forecast;
  /** When it was fetched, in ms since the epoch. */
  updatedAt: number;
}

const placeKey = (place: Place) => `${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`;

function readAll(): Saved[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list)
      ? list.filter(
          (s): s is Saved =>
            typeof s === 'object' && s !== null && typeof s.place === 'string' && typeof s.updatedAt === 'number' && typeof s.forecast?.current === 'object',
        )
      : [];
  } catch {
    return [];
  }
}

/** The last forecast fetched for a Place, if it is recent enough to show. */
export function savedForecast(place: Place): { forecast: Forecast; updatedAt: number } | null {
  const saved = readAll().find(s => s.place === placeKey(place));
  if (!saved || Date.now() - saved.updatedAt > TOO_OLD_MS) return null;
  return { forecast: saved.forecast, updatedAt: saved.updatedAt };
}

/** Keeps a Place's forecast for next time, alongside the few most recent other Places'. */
export function saveForecast(place: Place, forecast: Forecast, updatedAt: number): void {
  const key = placeKey(place);
  const list = [{ place: key, forecast, updatedAt }, ...readAll().filter(s => s.place !== key)].slice(0, KEEP);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Private browsing or full storage: it just loads fresh next time.
  }
}
