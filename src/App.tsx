import { DailyPeaks } from './components/DailyPeaks';
import { Freshness } from './components/Freshness';
import { PlaceSearch } from './components/PlaceSearch';
import { UkMap } from './components/UkMap';
import { UnitSwitch } from './components/UnitSwitch';
import { WindFlow } from './components/WindFlow';
import { WindGraph } from './components/WindGraph';
import { WindNow } from './components/WindNow';
import { useStored } from './storage';
import { SOUTHAMPTON, isPlace } from './weather/places';
import { useForecast } from './weather/useForecast';
import { isWindUnit, windBand } from './wind/wind';

export default function App() {
  const [place, setPlace] = useStored('place', SOUTHAMPTON, isPlace);
  const [unit, setUnit] = useStored('wind-unit', 'mph', isWindUnit);
  const { forecast, updatedAt, failed, retry } = useForecast(place);
  const current = forecast?.current;
  const band = windBand(current?.windSpeed ?? 0);

  return (
    <div className="app" style={{ '--band': band.color } as React.CSSProperties}>
      {current && (
        <WindFlow
          windDirection={current.windDirection}
          windSpeed={current.windSpeed}
          color={band.color}
          rainRate={current.rainRate}
          snowing={current.snowing}
          cloudCover={current.cloudCover}
        />
      )}
      <header className="top-bar">
        <PlaceSearch onChoose={setPlace} />
        <UnitSwitch unit={unit} onChange={setUnit} />
      </header>

      <main>
        <section className="hero">
          <div className="place">
            <h1>{place.name}</h1>
            {place.region && <p className="region">{place.region}</p>}
          </div>
          <UkMap place={place} />
          {forecast && updatedAt !== null ? (
            <>
              <p className="conditions">
                {forecast.current.condition}, {Math.round(forecast.current.cloudCover)}% cloud,{' '}
                {Math.round(forecast.current.temperature)}°C
                <span aria-hidden="true"> · </span>
                <Freshness updatedAt={updatedAt} failed={failed} onRetry={retry} />
              </p>
              <WindNow current={forecast.current} unit={unit} />
            </>
          ) : failed ? (
            <p className="conditions problem" role="alert">
              Couldn’t load the forecast for {place.name}. <button type="button" onClick={retry}>Retry</button>
            </p>
          ) : (
            <p className="conditions muted">Loading the forecast…</p>
          )}
        </section>

        {forecast && (
          <section className="ahead" aria-label="Forecast">
            <WindGraph hours={forecast.hours} unit={unit} />
            <DailyPeaks days={forecast.days} unit={unit} />
          </section>
        )}
      </main>

      <footer>
        Weather data by <a href="https://open-meteo.com/">Open-Meteo.com</a>, licensed{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Coastline from Natural Earth.
      </footer>
    </div>
  );
}
