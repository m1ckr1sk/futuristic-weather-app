// Test helper: builds responses shaped like Open-Meteo's real ones.
const pad = (n: number) => String(n).padStart(2, '0');

export interface FakeForecastOptions {
  currentTime?: string; // local time at the Place, e.g. '2026-12-18T17:15'
  windSpeed?: number; // mph, used for current and every hour unless hourlySpeed is given
  hourlySpeed?: (i: number) => number;
  days?: number;
  /** Amounts over the last 15 minutes, as Open-Meteo reports them (mm; snowfall in cm). */
  fallen?: { precipitation?: number; rain?: number; showers?: number; snowfall?: number };
  /** mm in each hour of the forecast. */
  hourlyRain?: (i: number) => number;
  /** °C now. */
  temperature?: number;
  /** °C it feels like now, with wind chill and humidity. */
  feelsLike?: number;
  /** Cloud Cover now, in %. */
  cloudCover?: number;
  /** Cloud Cover in each hour of the forecast, in %. */
  hourlyCloud?: (i: number) => number;
  /** Degrees the wind blows from now and in every hour. */
  windDirection?: number;
  /** WMO weather code now, which names the conditions. */
  weatherCode?: number;
}

export function fakeForecastResponse(o: FakeForecastOptions = {}) {
  const currentTime = o.currentTime ?? '2026-12-18T17:15';
  const days = o.days ?? 7;
  const speed = o.windSpeed ?? 18;
  const firstDay = new Date(`${currentTime.slice(0, 10)}T00:00Z`);
  const date = (d: number) => new Date(firstDay.getTime() + d * 86_400_000).toISOString().slice(0, 10);
  const hourly = Array.from({ length: days * 24 }, (_, i) => i);
  const hourSpeed = o.hourlySpeed ?? (() => speed);
  return {
    timezone: 'Europe/London',
    current: {
      time: currentTime,
      wind_speed_10m: speed,
      wind_gusts_10m: speed * 1.5,
      wind_direction_10m: o.windDirection ?? 228,
      temperature_2m: o.temperature ?? 9.3,
      apparent_temperature: o.feelsLike ?? 5.8,
      weather_code: o.weatherCode ?? 3,
      precipitation: o.fallen?.precipitation ?? 0,
      rain: o.fallen?.rain ?? 0,
      showers: o.fallen?.showers ?? 0,
      snowfall: o.fallen?.snowfall ?? 0,
      cloud_cover: o.cloudCover ?? 100,
    },
    hourly: {
      time: hourly.map(i => `${date(Math.floor(i / 24))}T${pad(i % 24)}:00`),
      wind_speed_10m: hourly.map(hourSpeed),
      wind_gusts_10m: hourly.map(i => hourSpeed(i) * 1.5),
      wind_direction_10m: hourly.map(() => o.windDirection ?? 228),
      precipitation: hourly.map(o.hourlyRain ?? (() => 0)),
      cloud_cover: hourly.map(o.hourlyCloud ?? (() => 100)),
    },
    daily: {
      time: Array.from({ length: days }, (_, d) => date(d)),
      wind_speed_10m_max: Array.from({ length: days }, (_, d) => 20 + d),
      wind_gusts_10m_max: Array.from({ length: days }, (_, d) => 30 + d),
      sunrise: Array.from({ length: days }, (_, d) => `${date(d)}T08:03`),
      sunset: Array.from({ length: days }, (_, d) => `${date(d)}T16:04`),
    },
  };
}

export function fakeSearchResponse(results: object[]) {
  return { results, generationtime_ms: 0.4 };
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
