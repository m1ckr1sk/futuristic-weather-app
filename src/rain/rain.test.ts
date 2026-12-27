import { rainIntensity } from './rain';

describe('rainIntensity', () => {
  test.each([
    [0.1, 'Light'], [2.4, 'Light'],
    [2.5, 'Moderate'], [10, 'Moderate'],
    [10.1, 'Heavy'], [40, 'Heavy'],
  ])('%d mm/h is %s', (mmPerHour, name) => {
    expect(rainIntensity(mmPerHour)).toBe(name);
  });

  test('nothing falling has no Rain Intensity', () => {
    expect(rainIntensity(0)).toBeNull();
  });
});
