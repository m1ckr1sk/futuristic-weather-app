import { hairInWind } from './hairInWind';

describe('hairInWind', () => {
  test('a westerly blows his hair to the east (right), an easterly to the west (left)', () => {
    expect(hairInWind(20, 270).lean).toBeGreaterThan(0);
    expect(hairInWind(20, 90).lean).toBeLessThan(0);
  });

  test('a northerly or southerly blows across his face, so his hair barely leans', () => {
    expect(Math.abs(hairInWind(20, 0).lean)).toBeLessThan(1);
    expect(Math.abs(hairInWind(20, 180).lean)).toBeLessThan(1);
  });

  test('the stronger the wind, the further it leans and the harder it flutters', () => {
    const breezy = hairInWind(15, 270);
    const gale = hairInWind(45, 270);
    expect(gale.lean).toBeGreaterThan(breezy.lean);
    expect(gale.flutter).toBeGreaterThan(breezy.flutter);
    expect(gale.flutterSeconds).toBeLessThan(breezy.flutterSeconds);
  });

  test('a northerly gale still makes it flutter', () => {
    expect(hairInWind(45, 0).flutter).toBeGreaterThan(hairInWind(15, 0).flutter);
  });

  test('still air leaves it standing up', () => {
    expect(hairInWind(0, 270)).toMatchObject({ lean: 0, flutter: 0 });
  });

  test('even a storm only bends it so far', () => {
    expect(hairInWind(120, 270).lean).toBe(hairInWind(70, 270).lean);
    expect(hairInWind(120, 270).lean).toBeLessThanOrEqual(40);
  });
});
