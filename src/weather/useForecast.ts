import { useCallback, useEffect, useRef, useState } from 'react';
import { getForecast } from './openMeteo';
import type { Forecast, Place } from './types';

const REFRESH_MS = 15 * 60_000;
/** On returning to the tab, data younger than this is fresh enough to keep. */
const RECENT_MS = 60_000;

interface ForecastState {
  forecast: Forecast | null;
  /** When the forecast shown was fetched, in ms since the epoch. */
  updatedAt: number | null;
  /** True when the most recent attempt to fetch failed. */
  failed: boolean;
}

const EMPTY: ForecastState = { forecast: null, updatedAt: null, failed: false };

/**
 * The forecast for a Place, kept fresh: fetched now, every 15 minutes while the page
 * is visible, and on returning to the page. A failed refresh keeps the last forecast.
 */
export function useForecast(place: Place) {
  const [state, setState] = useState<ForecastState>(EMPTY);
  const latest = useRef(0);
  const updatedAt = useRef<number | null>(null);

  const load = useCallback(async () => {
    const request = ++latest.current;
    try {
      const forecast = await getForecast(place);
      if (request !== latest.current) return;
      updatedAt.current = Date.now();
      setState({ forecast, updatedAt: updatedAt.current, failed: false });
    } catch {
      if (request !== latest.current) return;
      setState(s => ({ ...s, failed: true }));
    }
  }, [place]);

  useEffect(() => {
    // A new Place: never show the previous Place's weather under its name.
    updatedAt.current = null;
    setState(EMPTY);
    void load();

    let timer: ReturnType<typeof setInterval> | undefined;
    const startTimer = () => {
      clearInterval(timer);
      timer = setInterval(() => void load(), REFRESH_MS);
    };
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') {
        clearInterval(timer);
        return;
      }
      const age = updatedAt.current === null ? Infinity : Date.now() - updatedAt.current;
      if (age > RECENT_MS) void load();
      startTimer();
    };

    if (document.visibilityState === 'visible') startTimer();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      latest.current++;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [load]);

  return { ...state, retry: load };
}
