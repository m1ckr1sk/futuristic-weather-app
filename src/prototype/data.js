// PROTOTYPE - sample data only. Nothing here comes from a weather provider.
export const BANDS = [
  { name: 'Calm', from: 0, color: '#2a9fd6' },
  { name: 'Breezy', from: 13, color: '#1fae7a' },
  { name: 'Strong', from: 25, color: '#cf8a0e' },
  { name: 'Gale', from: 39, color: '#e5407e' },
];
export const bandOf = mph => [...BANDS].reverse().find(b => Math.round(mph) >= b.from);

export const UNITS = { mph: 1, kn: 0.868976, 'km/h': 1.609344, 'm/s': 0.44704 };
const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const compass = deg => POINTS[Math.round(deg / 22.5) % 16];
export const hh = d => `${String(d.getHours()).padStart(2, '0')}:00`;
export const dayName = d => d.toLocaleDateString('en-GB', { weekday: 'short' });

const BASE = { Calm: 7, Breezy: 18, Strong: 30, Gale: 44 };
const SKY = { Calm: 'Clear sky', Breezy: 'Partly cloudy', Strong: 'Overcast', Gale: 'Heavy rain' };

export function sample(scenario) {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  const at = i => {
    const speed = BASE[scenario] * (1 + 0.28 * Math.sin(i / 7.6) + 0.1 * Math.sin(i / 2.3 + 1));
    const t = new Date(start);
    t.setHours(t.getHours() + i);
    return { t, speed, gust: speed * (1.42 + 0.12 * Math.sin(i / 3)), dir: 228 + 30 * Math.sin(i / 11) };
  };
  const midnight = -start.getHours();
  const days = Array.from({ length: 7 }, (_, d) => {
    const hours = Array.from({ length: 24 }, (_, h) => at(midnight + d * 24 + h));
    return {
      t: hours[0].t,
      speed: Math.max(...hours.map(h => h.speed)),
      gust: Math.max(...hours.map(h => h.gust)),
    };
  });
  return {
    place: 'Southampton', region: 'England, United Kingdom', temp: 9, sky: SKY[scenario],
    now: at(0), hours: Array.from({ length: 48 }, (_, i) => at(i)), days,
  };
}
