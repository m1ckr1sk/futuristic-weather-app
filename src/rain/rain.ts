export type RainIntensity = 'Light' | 'Moderate' | 'Heavy';

/** Rain Intensity for a Rain Rate in mm/h, or null when nothing is falling. */
export function rainIntensity(mmPerHour: number): RainIntensity | null {
  if (mmPerHour <= 0) return null;
  if (mmPerHour < 2.5) return 'Light';
  if (mmPerHour <= 10) return 'Moderate';
  return 'Heavy';
}

/** "Moderate rain, 4.4 mm/h", or null when nothing is falling. */
export function describeRain(mmPerHour: number, snowing: boolean): string | null {
  const intensity = rainIntensity(mmPerHour);
  if (!intensity) return null;
  return `${intensity} ${snowing ? 'snow' : 'rain'}, ${mmPerHour.toFixed(1)} mm/h`;
}
