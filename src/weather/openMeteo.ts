import type { Forecast, Place } from './types';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

// WMO weather interpretation codes, as documented by Open-Meteo.
const CONDITIONS: Record<number, string> = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Light showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with hail',
};

interface RawForecast {
  current: {
    time: string;
    wind_speed_10m: number;
    wind_gusts_10m: number;
    wind_direction_10m: number;
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    precipitation: number;
    rain: number;
    showers: number;
    snowfall: number;
    cloud_cover: number;
  };
  hourly: {
    time: string[];
    wind_speed_10m: number[];
    wind_gusts_10m: number[];
    wind_direction_10m: number[];
    precipitation: number[];
    cloud_cover: number[];
  };
  daily: {
    time: string[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
    sunrise: string[];
    sunset: string[];
  };
}

const HOURS_AHEAD = 48;
/** Current amounts cover the last 15 minutes. */
const PER_HOUR = 4;
/** Open-Meteo: 1 cm of snow is about 0.7 mm of water. */
const SNOW_CM_TO_WATER_MM = 0.7;

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Weather service error ${response.status}`);
  return (await response.json()) as T;
}

export async function getForecast(place: Place): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'wind_speed_10m,wind_gusts_10m,wind_direction_10m,temperature_2m,apparent_temperature,weather_code,precipitation,rain,showers,snowfall,cloud_cover',
    hourly: 'wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation,cloud_cover',
    daily: 'wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset',
    wind_speed_unit: 'mph',
    timezone: 'Europe/London',
    forecast_days: '7',
  });
  const raw = await getJson<RawForecast>(`${FORECAST_URL}?${params}`);
  const c = raw.current;
  const h = raw.hourly;
  const thisHour = `${c.time.slice(0, 13)}:00`;
  const first = Math.max(0, h.time.indexOf(thisHour));
  const today = Math.max(0, raw.daily.time.indexOf(c.time.slice(0, 10)));
  return {
    current: {
      time: c.time,
      windSpeed: c.wind_speed_10m,
      gust: c.wind_gusts_10m,
      windDirection: c.wind_direction_10m,
      temperature: c.temperature_2m,
      feelsLike: c.apparent_temperature,
      condition: CONDITIONS[c.weather_code] ?? 'Unknown',
      // The fields can disagree (a total of 0 beside 0.03 mm of showers), so take the largest.
      rainRate: Math.max(c.precipitation, c.rain + c.showers + c.snowfall * SNOW_CM_TO_WATER_MM) * PER_HOUR,
      snowing: c.snowfall > 0 && c.rain + c.showers === 0,
      cloudCover: c.cloud_cover,
      sunrise: raw.daily.sunrise[today]!,
      sunset: raw.daily.sunset[today]!,
    },
    hours: h.time.slice(first, first + HOURS_AHEAD).map((time, i) => ({
      time,
      windSpeed: h.wind_speed_10m[first + i]!,
      gust: h.wind_gusts_10m[first + i]!,
      windDirection: h.wind_direction_10m[first + i]!,
      rainRate: h.precipitation[first + i]!, // an hour's amount is its rate per hour
      cloudCover: h.cloud_cover[first + i]!,
    })),
    days: raw.daily.time.map((date, i) => ({
      date,
      windSpeed: raw.daily.wind_speed_10m_max[i]!,
      gust: raw.daily.wind_gusts_10m_max[i]!,
    })),
  };
}

const SEARCH_URL = 'https://geocoding-api.open-meteo.com/v1/search';

interface RawSearch {
  results?: { name: string; latitude: number; longitude: number; admin1?: string; admin2?: string }[];
}

/** Places in the United Kingdom whose names match the text. */
export async function searchPlaces(text: string): Promise<Place[]> {
  const params = new URLSearchParams({ name: text, countryCode: 'GB', count: '8', language: 'en', format: 'json' });
  const raw = await getJson<RawSearch>(`${SEARCH_URL}?${params}`);
  return (raw.results ?? []).map(r => ({
    name: r.name,
    region: [r.admin2, r.admin1].filter(part => part && part !== r.name).join(', '),
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}
