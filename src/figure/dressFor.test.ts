import { dressFor } from './dressFor';

describe('dressFor', () => {
  test.each([
    [-4, 'freezing', 'hard'], [2.4, 'freezing', 'hard'],
    [2.5, 'cold', 'slight'], [9.4, 'cold', 'slight'],
    [9.5, 'mild', 'none'], [17.4, 'mild', 'none'],
    [17.5, 'warm', 'none'], [31, 'warm', 'none'],
  ])('%d°C is %s, shivering %s', (celsius, outfit, shiver) => {
    expect(dressFor(celsius)).toMatchObject({ outfit, shiver });
  });

  test('says what he is wearing', () => {
    expect(dressFor(0).description).toMatch(/coat, scarf, earmuffs and mittens/);
    expect(dressFor(6).description).toMatch(/scarf/);
    expect(dressFor(24).description).toMatch(/shorts/);
    expect(dressFor(24).description).toMatch(/wraparound shades/);
    expect(dressFor(14).description).not.toMatch(/shades/);
  });
});

describe('dressFor in the rain', () => {
  test('puts up an umbrella when it is raining', () => {
    expect(dressFor(14, { raining: true })).toMatchObject({ outfit: 'mild', umbrella: true });
    expect(dressFor(14, { raining: true }).description).toMatch(/under an umbrella/);
  });

  test('has no umbrella when it is dry', () => {
    expect(dressFor(14).umbrella).toBe(false);
    expect(dressFor(14).description).not.toMatch(/umbrella/);
  });
});

describe('dressFor in a gale', () => {
  test('his umbrella blows inside out when the Wind Speed reaches Gale strength', () => {
    expect(dressFor(8, { raining: true, windSpeed: 39 })).toMatchObject({ umbrella: true, insideOut: true });
    expect(dressFor(8, { raining: true, windSpeed: 39 }).description).toMatch(/umbrella blown inside out/);
  });

  test('it holds up in anything less', () => {
    expect(dressFor(8, { raining: true, windSpeed: 38 })).toMatchObject({ umbrella: true, insideOut: false });
    expect(dressFor(8, { raining: true, windSpeed: 38 }).description).not.toMatch(/inside out/);
  });

  test('a gale without rain is no reason for an umbrella', () => {
    expect(dressFor(8, { windSpeed: 50 })).toMatchObject({ umbrella: false, insideOut: false });
  });
});

describe('dressFor in the snow', () => {
  test('pulls a woolly hat down over his hair when it is snowing', () => {
    expect(dressFor(-1, { snowing: true })).toMatchObject({ hat: true });
    expect(dressFor(-1, { snowing: true }).description).toMatch(/woolly hat/);
  });

  test('no hat otherwise', () => {
    expect(dressFor(-1)).toMatchObject({ hat: false });
    expect(dressFor(-1).description).not.toMatch(/hat/);
  });
});
