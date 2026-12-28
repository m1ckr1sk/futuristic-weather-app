export type AnticName = 'horns' | 'glowstick' | 'whistle' | 'pogo' | 'twitch';

export interface Antic {
  name: AnticName;
  /** How long it lasts. */
  seconds: number;
}

/** Things the raver breaks into now and then. */
export const ANTICS: readonly Antic[] = [
  { name: 'horns', seconds: 2.6 }, // devil horns and tongue out
  { name: 'glowstick', seconds: 3 }, // waves a glow stick over his head
  { name: 'whistle', seconds: 2.4 }, // blows a rave whistle
  { name: 'pogo', seconds: 2.2 }, // jumps up and down
  { name: 'twitch', seconds: 2 }, // Firestarter head jerks and a manic stare
];

const SHORTEST_GAP = 9;
const LONGEST_GAP = 22;

/** How much likelier the glowstick is at night than any other antic. */
const NIGHT_GLOWSTICK = 3;

/** A random antic, never the one he just did. At night he favours the glowstick. */
export function nextAntic(previous: AnticName | null, random: () => number = Math.random, { night = false } = {}): Antic {
  const choices = ANTICS.filter(a => a.name !== previous);
  const weight = (a: Antic) => (night && a.name === 'glowstick' ? NIGHT_GLOWSTICK : 1);
  let roll = random() * choices.reduce((sum, a) => sum + weight(a), 0);
  for (const a of choices) {
    roll -= weight(a);
    if (roll < 0) return a;
  }
  return choices[choices.length - 1]!;
}

/** Seconds to wait before the next antic. */
export function anticGap(random: () => number = Math.random): number {
  return SHORTEST_GAP + random() * (LONGEST_GAP - SHORTEST_GAP);
}
