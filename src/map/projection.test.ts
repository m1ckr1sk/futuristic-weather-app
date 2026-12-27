import { projectUk } from './projection';
import { UK_VIEW_BOX } from './ukOutline';

const [left, top, width, height] = UK_VIEW_BOX.split(' ').map(Number) as [number, number, number, number];
const share = (lat: number, lon: number) => {
  const { x, y } = projectUk(lat, lon);
  return { across: (x - left) / width, down: (y - top) / height };
};

test.each([
  ['Lerwick', 60.155, -1.145],
  ['Southampton', 50.904, -1.404],
  ['Belfast', 54.597, -5.930],
  ['Lowestoft', 52.475, 1.751],
  ['Penzance', 50.119, -5.537],
])('%s lands inside the map', (_, lat, lon) => {
  const { across, down } = share(lat, lon);
  expect(across).toBeGreaterThan(0);
  expect(across).toBeLessThan(1);
  expect(down).toBeGreaterThan(0);
  expect(down).toBeLessThan(1);
});

test('north is up and east is right', () => {
  expect(share(60.155, -1.145).down).toBeLessThan(0.1); // Lerwick, top
  expect(share(50.904, -1.404).down).toBeGreaterThan(0.85); // Southampton, bottom
  expect(share(54.597, -5.930).across).toBeLessThan(share(52.475, 1.751).across); // Belfast west of Lowestoft
});
