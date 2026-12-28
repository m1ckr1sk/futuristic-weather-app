import { windBand } from '../wind/wind';

export type Outfit = 'freezing' | 'cold' | 'mild' | 'warm';
export type Shiver = 'hard' | 'slight' | 'none';

export interface Dress {
  outfit: Outfit;
  shiver: Shiver;
  /** Held up whenever rain is falling. */
  umbrella: boolean;
  /** The umbrella has blown inside out, in a gale. */
  insideOut: boolean;
  /** A woolly hat pulled down over his hair, when it is snowing. */
  hat: boolean;
  /** What he is wearing and doing, for people who can't see the figure. */
  description: string;
}

interface Weather {
  raining?: boolean;
  snowing?: boolean;
  /** mph */
  windSpeed?: number;
}

/** How the raver dresses for a temperature in °C, judged on the whole degrees shown on screen. */
export function dressFor(celsius: number, { raining = false, snowing = false, windSpeed = 0 }: Weather = {}): Dress {
  const { outfit, shiver, description } = dressForTemperature(Math.round(celsius));
  const insideOut = raining && windBand(windSpeed).name === 'Gale';
  return {
    outfit,
    shiver,
    umbrella: raining,
    insideOut,
    hat: snowing,
    description:
      description +
      (snowing ? ', in a woolly hat squashing his hair' : '') +
      (insideOut ? ', under an umbrella blown inside out' : raining ? ', under an umbrella' : ''),
  };
}

function dressForTemperature(t: number): Pick<Dress, 'outfit' | 'shiver' | 'description'> {
  if (t < 3)
    return { outfit: 'freezing', shiver: 'hard', description: 'Raver wrapped up in a coat, scarf, earmuffs and mittens over his flag jumper, shivering hard' };
  if (t < 10)
    return { outfit: 'cold', shiver: 'slight', description: 'Raver in his flag jumper and a scarf, shivering' };
  if (t < 18)
    return { outfit: 'mild', shiver: 'none', description: 'Raver in his flag jumper and jeans' };
  return { outfit: 'warm', shiver: 'none', description: 'Raver in a flag T-shirt, shorts and wraparound shades, dancing' };
}
