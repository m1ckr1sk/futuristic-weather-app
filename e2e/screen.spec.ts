import { expect, test, type Page } from '@playwright/test';
import { fakeForecastResponse, type FakeForecastOptions } from '../src/weather/fakeOpenMeteo';

// The fake day has sunrise at 08:03 and sunset at 16:04.
const NOON = '2026-12-18T12:30';
const DUSK = '2026-12-18T16:04';
const NIGHT = '2026-12-18T21:00';

// The streaks, rain and clouds move at random, so they're left out of screenshots.
const STILL = 'canvas { visibility: hidden }';

/** Opens the app with Open-Meteo answering with this forecast, and collects any errors. No random antics, unless the query asks for one. */
async function open(page: Page, forecast: FakeForecastOptions, query = '?antic=none') {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.route('https://api.open-meteo.com/**', route =>
    route.fulfill({ json: fakeForecastResponse(forecast), headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
  await page.goto('/' + query);
  await expect(page.getByRole('region', { name: 'Wind now' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: STILL });
  return errors;
}

/** The look of the top of the screen: the Place, the conditions, the wind and the raver. */
async function looksLike(page: Page, name: string) {
  await expect(page.locator('.hero')).toHaveScreenshot(`${name}.png`);
}

const scenes: { name: string; forecast: FakeForecastOptions; raver: RegExp; conditions: RegExp }[] = [
  {
    name: 'warm-clear-noon',
    forecast: { currentTime: NOON, temperature: 24, feelsLike: 24.3, cloudCover: 5, weatherCode: 0, windSpeed: 8 },
    raver: /flag T-shirt, shorts and wraparound shades/,
    conditions: /Clear sky, 5% cloud, 24°C ·/,
  },
  {
    name: 'mild-overcast-dusk',
    forecast: { currentTime: DUSK, temperature: 14, feelsLike: 11.6, cloudCover: 100, weatherCode: 3, windSpeed: 18 },
    raver: /^Raver in his flag jumper and jeans$/,
    conditions: /Overcast, 100% cloud, 14°C, feels like 12°C/,
  },
  {
    name: 'cold-rain-night',
    forecast: { currentTime: NIGHT, temperature: 6, feelsLike: 1.2, cloudCover: 90, weatherCode: 63, windSpeed: 30, fallen: { precipitation: 0.6, rain: 0.6 } },
    raver: /^Raver in his flag jumper and a scarf, shivering, under an umbrella$/,
    conditions: /Rain, 90% cloud, 6°C, feels like 1°C/,
  },
  {
    name: 'freezing-snow-noon',
    forecast: { currentTime: NOON, temperature: -2, feelsLike: -9.4, cloudCover: 100, weatherCode: 73, windSpeed: 45, windDirection: 20, fallen: { precipitation: 0.3, snowfall: 0.2 } },
    raver: /^Raver wrapped up in a coat.*shivering hard, in a woolly hat squashing his hair$/,
    conditions: /Snow, 100% cloud, -2°C, feels like -9°C/,
  },
  {
    name: 'cold-gale-rain-dusk',
    forecast: { currentTime: DUSK, temperature: 8, feelsLike: 2.1, cloudCover: 100, weatherCode: 65, windSpeed: 48, windDirection: 250, fallen: { precipitation: 2, rain: 2 } },
    raver: /^Raver in his flag jumper and a scarf, shivering, under an umbrella blown inside out$/,
    conditions: /Heavy rain, 100% cloud, 8°C, feels like 2°C/,
  },
];

for (const scene of scenes) {
  test(`${scene.name}`, async ({ page }) => {
    const errors = await open(page, scene.forecast);

    await expect(page.locator('.conditions')).toHaveText(scene.conditions);
    await expect(page.getByRole('img', { name: /Raver/ })).toHaveAttribute('aria-label', scene.raver);
    await looksLike(page, scene.name);
    expect(errors).toEqual([]);
  });
}

for (const antic of ['horns', 'glowstick', 'whistle', 'pogo', 'twitch']) {
  test(`antic: ${antic}`, async ({ page }) => {
    const errors = await open(page, { currentTime: NIGHT, temperature: 14, feelsLike: 13.8, cloudCover: 40, weatherCode: 2 }, `?antic=${antic}`);

    await expect(page.locator(`.raver.antic-${antic}`)).toBeVisible();
    await looksLike(page, `antic-${antic}`);
    expect(errors).toEqual([]);
  });
}

test('the whole screen, with the graph and the daily peaks', async ({ page }) => {
  const errors = await open(page, {
    currentTime: NOON,
    temperature: 11,
    feelsLike: 7.5,
    cloudCover: 60,
    weatherCode: 2,
    hourlySpeed: i => 10 + 25 * Math.sin(i / 6) ** 2,
    hourlyRain: i => (i > 10 && i < 16 ? 1.5 : 0),
    hourlyCloud: i => (i * 7) % 100,
  });

  await expect(page.getByRole('region', { name: 'Forecast' })).toBeVisible();
  await expect(page).toHaveScreenshot('whole-screen.png', { fullPage: true });
  expect(errors).toEqual([]);
});

test.describe('using my location', () => {
  test.use({ permissions: ['geolocation'] });

  test('in the UK, shows the forecast there', async ({ page, context }) => {
    await context.setGeolocation({ latitude: 51.4545, longitude: -2.5879 });
    const errors = await open(page, { currentTime: NOON, temperature: 9, feelsLike: 6.2, cloudCover: 70, weatherCode: 3 });

    await page.getByRole('button', { name: 'Use my location' }).click();

    await expect(page.getByRole('heading', { name: 'Your location' })).toBeVisible();
    await expect(page.getByText('51.45°N, 2.59°W')).toBeVisible();
    await expect(page.locator('.top-bar')).toHaveScreenshot('my-location-top-bar.png');
    expect(errors).toEqual([]);
  });

  test('outside the UK, says so', async ({ page, context }) => {
    await context.setGeolocation({ latitude: 48.8566, longitude: 2.3522 });
    const errors = await open(page, { currentTime: NOON, temperature: 9, feelsLike: 6.2, cloudCover: 70, weatherCode: 3 });

    await page.getByRole('button', { name: 'Use my location' }).click();

    await expect(page.getByRole('alert')).toHaveText(/outside the UK/);
    await expect(page).toHaveScreenshot('my-location-outside-uk.png');
    expect(errors).toEqual([]);
  });
});
