import { compassPoint, formatWind, windBand } from './wind';

describe('windBand', () => {
  test.each([
    [0, 'Calm'], [12, 'Calm'],
    [13, 'Breezy'], [24, 'Breezy'],
    [25, 'Strong'], [38, 'Strong'],
    [39, 'Gale'], [80, 'Gale'],
  ])('%d mph is %s', (mph, name) => {
    expect(windBand(mph).name).toBe(name);
  });
});

test('the band agrees with the whole number shown on screen', () => {
  expect(windBand(12.6).name).toBe('Breezy');
  expect(windBand(12.4).name).toBe('Calm');
});

describe('formatWind', () => {
  test.each([
    ['mph', '20'], ['kn', '17'], ['km/h', '32'], ['m/s', '9'],
  ] as const)('20 mph in %s is %s', (unit, shown) => {
    expect(formatWind(20, unit)).toBe(shown);
  });
});

describe('compassPoint', () => {
  test.each([
    [0, 'N'], [22, 'NNE'], [90, 'E'], [228, 'SW'], [250, 'WSW'], [350, 'N'], [360, 'N'],
  ])('%d° is %s', (deg, point) => {
    expect(compassPoint(deg)).toBe(point);
  });
});
