import { useCallback, useEffect, useRef, useState } from 'react';
import { saveForecast, savedForecast } from './forecastCache';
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

/** What to show for a Place before the network answers: its last forecast, if recent. */
function startingState(place: Place): ForecastState {
  const saved = savedForecast(place);
  return saved ? { ...saved, failed: false } : EMPTY;
}

/**
 * The forecast for a Place, kept fresh: its last forecast at once if there is a recent
 * one, then fetched now, every 15 minutes while the page is visible, and on returning
 * to the page. A failed refresh keeps the last forecast.
 */
export function useForecast(place: Place) {
  const [state, setState] = useState<ForecastState>(() => startingState(place));
  const latest = useRef(0);
  const updatedAt = useRef<number | null>(state.updatedAt);

  const load = useCallback(async () => {
    const request = ++latest.current;
    try {
      const forecast = await getForecast(place);
      if (request !== latest.current) return;
      updatedAt.current = Date.now();
      saveForecast(place, forecast, updatedAt.current);
      setState({ forecast, updatedAt: updatedAt.current, failed: false });
    } catch {
      if (request !== latest.current) return;
      setState(s => ({ ...s, failed: true }));
    }
  }, [place]);

  useEffect(() => {
    // A new Place: never show the previous Place's weather under its name.
    const starting = startingState(place);
    updatedAt.current = starting.updatedAt;
    setState(starting);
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
  }, [load, place]);

  return { ...state, retry: load };
}
