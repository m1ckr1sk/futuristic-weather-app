export type Outfit = 'freezing' | 'cold' | 'mild' | 'warm';
export type Shiver = 'hard' | 'slight' | 'none';

export interface Dress {
  outfit: Outfit;
  shiver: Shiver;
  /** Held up whenever rain is falling. */
  umbrella: boolean;
  /** What he is wearing and doing, for people who can't see the figure. */
  description: string;
}

/** How the raver dresses for a temperature in °C, judged on the whole degrees shown on screen. */
export function dressFor(celsius: number, { raining = false }: { raining?: boolean } = {}): Dress {
  const dress = dressForTemperature(Math.round(celsius));
  return raining
    ? { ...dress, umbrella: true, description: `${dress.description}, under an umbrella` }
    : { ...dress, umbrella: false };
}

function dressForTemperature(t: number): Omit<Dress, 'umbrella'> {
  if (t < 3)
    return { outfit: 'freezing', shiver: 'hard', description: 'Raver wrapped up in a coat, scarf, earmuffs and mittens over his flag jumper, shivering hard' };
  if (t < 10)
    return { outfit: 'cold', shiver: 'slight', description: 'Raver in his flag jumper and a scarf, shivering' };
  if (t < 18)
    return { outfit: 'mild', shiver: 'none', description: 'Raver in his flag jumper and jeans' };
  return { outfit: 'warm', shiver: 'none', description: 'Raver in a flag T-shirt, shorts and wraparound shades, dancing' };
}
