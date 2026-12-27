// Test helper: builds responses shaped like Open-Meteo's real ones.
const pad = (n: number) => String(n).padStart(2, '0');

export interface FakeForecastOptions {
  currentTime?: string; // local time at the Place, e.g. '2026-12-18T17:15'
  windSpeed?: number; // mph, used for current and every hour unless hourlySpeed is given
  hourlySpeed?: (i: number) => number;
  days?: number;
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
      wind_direction_10m: 228,
      temperature_2m: 9.3,
      weather_code: 3,
    },
    hourly: {
      time: hourly.map(i => `${date(Math.floor(i / 24))}T${pad(i % 24)}:00`),
      wind_speed_10m: hourly.map(hourSpeed),
      wind_gusts_10m: hourly.map(i => hourSpeed(i) * 1.5),
      wind_direction_10m: hourly.map(() => 228),
    },
    daily: {
      time: Array.from({ length: days }, (_, d) => date(d)),
      wind_speed_10m_max: Array.from({ length: days }, (_, d) => 20 + d),
      wind_gusts_10m_max: Array.from({ length: days }, (_, d) => 30 + d),
    },
  };
}

export function fakeSearchResponse(results: object[]) {
  return { results, generationtime_ms: 0.4 };
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
