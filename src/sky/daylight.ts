/** Times are UK local wall-clock strings, 'YYYY-MM-DDTHH:mm'. */
export interface SunTimes {
  sunrise: string;
  sunset: string;
}

/** Minutes either side of sunrise and sunset over which the sky lightens or darkens. */
const TWILIGHT_MINUTES = 30;

const minutesOfDay = (time: string) => Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16));

/** 0 for 0 or less, 1 for 1 or more, easing in and out between. */
const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

/** Daylight at the given time: 0 at night, 1 in full day, 0.5 at sunrise and at sunset. */
export function daylight(time: string, sun: SunTimes): number {
  const now = minutesOfDay(time);
  const rising = (now - minutesOfDay(sun.sunrise) + TWILIGHT_MINUTES) / (2 * TWILIGHT_MINUTES);
  const setting = (minutesOfDay(sun.sunset) + TWILIGHT_MINUTES - now) / (2 * TWILIGHT_MINUTES);
  return Math.min(ease(rising), ease(setting));
}
