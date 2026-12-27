import { daylight } from './daylight';

// A December day in Southampton.
const sun = { sunrise: '2026-12-27T08:08', sunset: '2026-12-27T16:08' };
const at = (hhmm: string) => daylight(`2026-12-27T${hhmm}`, sun);

describe('daylight', () => {
  test('is full day between the twilights', () => {
    expect(at('12:00')).toBe(1);
    expect(at('08:40')).toBe(1);
    expect(at('15:35')).toBe(1);
  });

  test('is night well before sunrise and well after sunset', () => {
    expect(at('02:00')).toBe(0);
    expect(at('07:20')).toBe(0);
    expect(at('16:55')).toBe(0);
    expect(at('23:30')).toBe(0);
  });

  test('rises through the twilight around sunrise', () => {
    expect(at('07:40')).toBeGreaterThan(0);
    expect(at('07:40')).toBeLessThan(at('08:08'));
    expect(at('08:08')).toBeLessThan(at('08:30'));
    expect(at('08:30')).toBeLessThan(1);
  });

  test('falls through the twilight around sunset', () => {
    expect(at('15:45')).toBeLessThan(1);
    expect(at('15:45')).toBeGreaterThan(at('16:08'));
    expect(at('16:08')).toBeGreaterThan(at('16:35'));
    expect(at('16:35')).toBeGreaterThan(0);
  });

  test('is halfway at sunrise and at sunset', () => {
    expect(at('08:08')).toBeCloseTo(0.5, 1);
    expect(at('16:08')).toBeCloseTo(0.5, 1);
  });
});
