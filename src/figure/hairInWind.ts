export interface HairInWind {
  /** Degrees the spikes bend over, clockwise (to the right) for wind going east. */
  lean: number;
  /** Degrees they whip either side of that lean. */
  flutter: number;
  /** Seconds for one whip back and forth. */
  flutterSeconds: number;
}

/** Past this Wind Speed (mph) his hair can't bend or whip any further. */
const STRONGEST = 70;
const MOST_LEAN = 38;
const MOST_FLUTTER = 14;

/**
 * How the wind moves his hair. He faces us, so only the wind's east–west part, as on
 * a map, bends it sideways; any wind at all makes it flutter, harder as it strengthens.
 */
export function hairInWind(windSpeed: number, windDirection: number): HairInWind {
  const strength = Math.min(Math.max(windSpeed, 0), STRONGEST) / STRONGEST;
  const going = ((windDirection + 180) * Math.PI) / 180; // Wind Direction is where it comes from
  const eastward = Math.sin(going);
  const lean = Math.round(eastward * strength * MOST_LEAN * 10) / 10;
  return {
    lean: lean === 0 ? 0 : lean, // never -0
    flutter: Math.round(Math.sqrt(strength) * MOST_FLUTTER * 10) / 10,
    flutterSeconds: Math.round((1.1 - strength * 0.9) * 100) / 100,
  };
}
