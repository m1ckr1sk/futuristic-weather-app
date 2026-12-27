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
  condition: string;
}

export interface ForecastHour {
  time: string;
  windSpeed: number;
  gust: number;
  windDirection: number;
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
