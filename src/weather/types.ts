/** Somewhere in the United Kingdom, identified by its coordinates. */
export interface Place {
  name: string;
  /** Distinguishes Places that share a name, e.g. "Isle of Wight, England". */
  region: string;
  latitude: number;
  longitude: number;
}

/** Times are UK local time as 'YYYY-MM-DDTHH:mm'. Wind is always in mph. */
export interface CurrentConditions {
  time: string;
  windSpeed: number;
  gust: number;
  windDirection: number;
  temperature: number;
  /** °C it feels like, with wind chill and humidity. */
  feelsLike: number;
  condition: string;
  /** mm/h of water, rain and snow together. 0 when nothing is falling. */
  rainRate: number;
  /** True when what is falling is snow rather than rain. */
  snowing: boolean;
  /** Cloud Cover, 0–100 %. */
  cloudCover: number;
  /** Today's sunrise and sunset at the Place. */
  sunrise: string;
  sunset: string;
}

export interface ForecastHour {
  time: string;
  windSpeed: number;
  gust: number;
  windDirection: number;
  /** mm/h of water falling during the hour. */
  rainRate: number;
  /** Cloud Cover, 0–100 %. */
  cloudCover: number;
}

export interface DailyPeak {
  /** 'YYYY-MM-DD' */
  date: string;
  windSpeed: number;
  gust: number;
}

export interface Forecast {
  current: CurrentConditions;
  hours: ForecastHour[];
  days: DailyPeak[];
}
