import { formatWind, windBand, type WindUnit } from '../wind/wind';
import type { DailyPeak } from '../weather/types';
import { dayName } from './time';

export function DailyPeaks({ days, unit }: { days: DailyPeak[]; unit: WindUnit }) {
  return (
    <section className="daily-peaks" aria-labelledby="daily-peaks-title">
      <h2 id="daily-peaks-title">Daily Peak <span className="muted">Wind Speed / Gust, {unit}</span></h2>
      <ol>
        {days.map((day, i) => {
          const band = windBand(day.windSpeed);
          return (
            <li key={day.date}>
              <span className="day">{i === 0 ? 'Today' : dayName(day.date)}</span>
              <b>
                {formatWind(day.windSpeed, unit)}
                <small> / {formatWind(day.gust, unit)}</small>
              </b>
              <span className="band"><i className="swatch" style={{ background: band.color }} />{band.name}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
