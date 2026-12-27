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
  });
});
