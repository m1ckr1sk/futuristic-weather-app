import { getForecast, searchPlaces } from './openMeteo';
import { fakeForecastResponse, fakeSearchResponse, json } from './fakeOpenMeteo';
import type { Place } from './types';

const southampton: Place = { name: 'Southampton', region: 'England', latitude: 50.904, longitude: -1.404 };

function serve(...bodies: Response[]) {
  const fetch = vi.fn<typeof globalThis.fetch>();
  for (const b of bodies) fetch.mockResolvedValueOnce(b);
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

describe('getForecast', () => {
  test('gives the Current Conditions at the Place', async () => {
    serve(json(fakeForecastResponse({ windSpeed: 18 })));

    const { current } = await getForecast(southampton);

    expect(current).toEqual({
      time: '2026-12-18T17:15',
      windSpeed: 18,
      gust: 27,
      windDirection: 228,
      temperature: 9.3,
      condition: 'Overcast',
    });
  });

  test('gives 48 Forecast Hours starting from the current hour', async () => {
    serve(json(fakeForecastResponse({ currentTime: '2026-12-18T17:15', hourlySpeed: i => i })));

    const { hours } = await getForecast(southampton);

    expect(hours).toHaveLength(48);
    expect(hours[0]).toEqual({ time: '2026-12-18T17:00', windSpeed: 17, gust: 25.5, windDirection: 228 });
    expect(hours[47]?.time).toBe('2026-12-20T16:00');
  });

  test('gives a Daily Peak for each of the next seven days, starting today', async () => {
    serve(json(fakeForecastResponse({ currentTime: '2026-12-18T17:15' })));

    const { days } = await getForecast(southampton);

    expect(days).toHaveLength(7);
    expect(days[0]).toEqual({ date: '2026-12-18', windSpeed: 20, gust: 30 });
    expect(days[6]).toEqual({ date: '2026-12-24', windSpeed: 26, gust: 36 });
  });

  test('fails clearly when the weather service refuses the request', async () => {
    serve(json({ error: true, reason: 'Latitude must be in range of -90 to 90°.' }, 400));

    await expect(getForecast(southampton)).rejects.toThrow('Weather service error 400');
  });
});

describe('searchPlaces', () => {
  test('finds UK Places, with a region to tell same-named ones apart', async () => {
    const fetch = serve(json(fakeSearchResponse([
      { name: 'Newport', latitude: 51.58774, longitude: -2.99835, country_code: 'GB', admin1: 'Wales', admin2: 'City of Newport' },
      { name: 'Newport', latitude: 50.70096, longitude: -1.29214, country_code: 'GB', admin1: 'England', admin2: 'Isle of Wight' },
    ])));

    const places = await searchPlaces('Newport');

    expect(places).toEqual([
      { name: 'Newport', region: 'City of Newport, Wales', latitude: 51.58774, longitude: -2.99835 },
      { name: 'Newport', region: 'Isle of Wight, England', latitude: 50.70096, longitude: -1.29214 },
    ]);
    const url = new URL(String(fetch.mock.calls[0]?.[0]));
    expect(url.searchParams.get('name')).toBe('Newport');
    expect(url.searchParams.get('countryCode')).toBe('GB');
  });

  test('does not repeat the Place name in its region', async () => {
    serve(json(fakeSearchResponse([
      { name: 'Southampton', latitude: 50.90395, longitude: -1.40428, country_code: 'GB', admin1: 'England', admin2: 'Southampton' },
    ])));

    expect((await searchPlaces('Southampton'))[0]?.region).toBe('England');
  });

  test('finds nothing when no UK Place matches', async () => {
    serve(json({ generationtime_ms: 0.3 }));

    expect(await searchPlaces('St Helier')).toEqual([]);
  });
});
