import { ANTICS, anticGap, nextAntic } from './antics';

/** Feeds the given numbers in turn, as Math.random would. */
const rolls = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length]!;
};

describe('nextAntic', () => {
  test('never does the same antic twice in a row', () => {
    for (const previous of ANTICS) {
      for (const roll of [0, 0.2, 0.5, 0.8, 0.999]) {
        expect(nextAntic(previous.name, () => roll).name).not.toBe(previous.name);
      }
    }
  });

  test('gets round to every antic', () => {
    const random = rolls(0, 0.21, 0.41, 0.61, 0.81, 0.999);
    const seen = new Set(Array.from({ length: 30 }, () => nextAntic(null, random).name));
    expect(seen.size).toBe(ANTICS.length);
  });

  test('at night he picks up the glowstick more often', () => {
    const share = (night: boolean) => {
      const evenly = Array.from({ length: 1000 }, (_, i) => (i + 0.5) / 1000);
      return evenly.filter(roll => nextAntic(null, () => roll, { night }).name === 'glowstick').length / 1000;
    };
    expect(share(false)).toBeCloseTo(1 / 5, 2);
    expect(share(true)).toBeCloseTo(3 / 7, 2);
  });

  test('even at night, never the glowstick twice in a row', () => {
    for (const roll of [0, 0.2, 0.5, 0.8, 0.999]) {
      expect(nextAntic('glowstick', () => roll, { night: true }).name).not.toBe('glowstick');
    }
  });

  test('each antic lasts a couple of seconds', () => {
    for (const antic of ANTICS) {
      expect(antic.seconds).toBeGreaterThanOrEqual(1.5);
      expect(antic.seconds).toBeLessThanOrEqual(4);
    }
  });
});

describe('anticGap', () => {
  test('waits between 9 and 22 seconds between antics', () => {
    expect(anticGap(() => 0)).toBe(9);
    expect(anticGap(() => 0.999)).toBeLessThanOrEqual(22);
    expect(anticGap(() => 0.999)).toBeGreaterThan(21);
  });
});
