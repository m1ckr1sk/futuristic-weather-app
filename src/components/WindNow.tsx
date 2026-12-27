import { compassPoint, formatWind, windBand, type WindUnit } from '../wind/wind';
import type { CurrentConditions } from '../weather/types';
import { describeRain } from '../rain/rain';

/** The hero: Wind Speed now, with its Wind Band, Gust and Wind Direction. */
export function WindNow({ current, unit }: { current: CurrentConditions; unit: WindUnit }) {
  const band = windBand(current.windSpeed);
  const rain = describeRain(current.rainRate, current.snowing);
  return (
    <section className="wind-now" aria-label="Wind now">
      <p className="wind-speed">
        {formatWind(current.windSpeed, unit)}
        <span className="wind-unit"> {unit}</span>
      </p>
      <p className="wind-summary">
        <i className="swatch" aria-hidden="true" />
        {band.name}, gusting <b>{formatWind(current.gust, unit)}</b>,{' '}
        <svg className="arrow" viewBox="-10 -10 20 20" aria-hidden="true">
          {/* Points where the air is going; the words say where it comes from. */}
          <path d="M0 -9 L6 7 L0 3 L-6 7 Z" transform={`rotate(${current.windDirection + 180})`} />
        </svg>
        from <b>{compassPoint(current.windDirection)}</b>
        {rain && <span className="rain-summary"> · {rain}</span>}
      </p>
    </section>
  );
}
