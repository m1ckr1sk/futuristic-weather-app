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
