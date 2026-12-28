import { fakeForecastResponse, json, type FakeForecastOptions } from '../weather/fakeOpenMeteo';

type Reply = Response | (() => Response | Promise<Response>) | Error;

/** Fakes Open-Meteo at the network boundary. Queue replies per service; the last one repeats. */
export function fakeNetwork() {
  const queues = { forecast: [] as Reply[], search: [] as Reply[] };
  const fetch = vi.fn(async (input: string | URL | Request) => {
    const url = new URL(String(input));
    const queue = url.hostname.startsWith('geocoding') ? queues.search : queues.forecast;
    const reply = queue.length > 1 ? queue.shift()! : queue[0];
    if (!reply) throw new Error(`No fake reply for ${url}`);
    if (reply instanceof Error) throw reply;
    return typeof reply === 'function' ? reply() : reply.clone();
  });
  vi.stubGlobal('fetch', fetch);
  const api = {
    fetch,
    forecast(options?: FakeForecastOptions) {
      queues.forecast.push(json(fakeForecastResponse(options)));
      return api;
    },
    /** The forecast service never answers, so the screen stays as it is while waiting. */
    forecastHangs() {
      queues.forecast.push(() => new Promise<Response>(() => {}));
      return api;
    },
    forecastFails() {
      queues.forecast.push(new TypeError('Failed to fetch'));
      return api;
    },
    search(results: object[]) {
      queues.search.push(json({ results }));
      return api;
    },
    /** URLs requested from the forecast service, in order. */
    forecastRequests: () => fetch.mock.calls.map(([u]) => new URL(String(u))).filter(u => !u.hostname.startsWith('geocoding')),
  };
  return api;
}
