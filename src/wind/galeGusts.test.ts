import { galeGusts } from './galeGusts';

const hour = (time: string, gust: number) => ({ time, gust });

describe('galeGusts', () => {
  test('finds each run of hours whose Gust reaches Gale strength, ending when the last hour does', () => {
    const hours = [
      hour('2026-12-18T12:00', 30),
      hour('2026-12-18T13:00', 39),
      hour('2026-12-18T14:00', 52),
      hour('2026-12-18T15:00', 20),
      hour('2026-12-18T16:00', 41),
    ];

    expect(galeGusts(hours)).toEqual([
      { first: 1, last: 2, from: '2026-12-18T13:00', to: '2026-12-18T15:00' },
      { first: 4, last: 4, from: '2026-12-18T16:00', to: '2026-12-18T17:00' },
    ]);
  });

  test('counts a Gust as Gale strength from 39 mph, as shown in whole numbers', () => {
    expect(galeGusts([hour('2026-12-18T12:00', 38.4)])).toEqual([]);
    expect(galeGusts([hour('2026-12-18T12:00', 38.5)])).toHaveLength(1);
  });

  test('a run that ends at 23:00 ends at midnight the next day', () => {
    expect(galeGusts([hour('2026-12-31T23:00', 45)])[0]?.to).toBe('2027-01-01T00:00');
  });

  test('finds none on a gentler day', () => {
    expect(galeGusts([hour('2026-12-18T12:00', 20), hour('2026-12-18T13:00', 25)])).toEqual([]);
  });
});
