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
