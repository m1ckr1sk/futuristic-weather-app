import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { fakeNetwork } from './test/fakeNetwork';

const windNow = () => screen.findByRole('region', { name: 'Wind now' });

test('opens on Southampton showing the wind right now', async () => {
  const net = fakeNetwork().forecast({ windSpeed: 18 });

  render(<App />);

  const now = await windNow();
  expect(screen.getByRole('heading', { name: /Southampton/ })).toBeInTheDocument();
  expect(within(now).getByText('18')).toBeInTheDocument();
  expect(now).toHaveTextContent(/Breezy, gusting 27, from SW/);
  expect(net.forecastRequests()[0]?.searchParams.get('latitude')).toBe('50.904');
});

test('switching wind units changes the numbers and is remembered', async () => {
  fakeNetwork().forecast({ windSpeed: 18 });
  const { unmount } = render(<App />);
  await windNow();

  await userEvent.click(screen.getByRole('button', { name: 'km/h' }));

  expect(within(await windNow()).getByText('29')).toBeInTheDocument();
  expect(await windNow()).toHaveTextContent(/gusting 43/);

  unmount();
  render(<App />);
  expect(within(await windNow()).getByText('29')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'km/h' })).toHaveAttribute('aria-pressed', 'true');
});

const NEWPORTS = [
  { name: 'Newport', latitude: 51.58774, longitude: -2.99835, country_code: 'GB', admin1: 'Wales', admin2: 'City of Newport' },
  { name: 'Newport', latitude: 50.70096, longitude: -1.29214, country_code: 'GB', admin1: 'England', admin2: 'Isle of Wight' },
];

test('choosing a searched Place shows its wind, and it is remembered', async () => {
  const net = fakeNetwork().forecast({ windSpeed: 18 }).search(NEWPORTS);
  const { unmount } = render(<App />);
  await windNow();

  await userEvent.type(screen.getByRole('combobox', { name: 'Search for a place' }), 'Newport');
  await userEvent.click(await screen.findByRole('option', { name: 'Newport, Isle of Wight, England' }));

  expect(await screen.findByRole('heading', { name: /Newport/ })).toBeInTheDocument();
  expect(net.forecastRequests().at(-1)?.searchParams.get('latitude')).toBe('50.70096');

  unmount();
  render(<App />);
  expect(screen.getByRole('heading', { name: /Newport/ })).toBeInTheDocument();
  expect(screen.getByText('Isle of Wight, England')).toBeInTheDocument();
});

test('the keyboard can choose a searched Place', async () => {
  fakeNetwork().forecast().search(NEWPORTS);
  render(<App />);

  await userEvent.type(screen.getByRole('combobox', { name: 'Search for a place' }), 'Newport');
  await screen.findByRole('option', { name: 'Newport, Isle of Wight, England' });
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');

  expect(await screen.findByText('Isle of Wight, England')).toBeInTheDocument();
});

describe('keeping the forecast fresh', () => {
  const setVisibility = (state: DocumentVisibilityState) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
    document.dispatchEvent(new Event('visibilitychange'));
  };

  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => {
    vi.useRealTimers();
    setVisibility('visible');
  });

  test('refreshes every 15 minutes while the page is visible', async () => {
    fakeNetwork().forecast({ windSpeed: 18 }).forecast({ windSpeed: 30 });
    render(<App />);
    expect(within(await windNow()).getByText('18')).toBeInTheDocument();

    await vi.advanceTimersByTimeAsync(15 * 60_000);

    expect(within(await windNow()).getByText('30')).toBeInTheDocument();
  });

  test('does not refresh while hidden, and catches up on return', async () => {
    const net = fakeNetwork().forecast({ windSpeed: 18 }).forecast({ windSpeed: 30 });
    render(<App />);
    await windNow();

    setVisibility('hidden');
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    expect(net.forecastRequests()).toHaveLength(1);

    setVisibility('visible');
    expect(within(await windNow()).getByText('30')).toBeInTheDocument();
  });

  test('a failed refresh keeps the last numbers and says how old they are', async () => {
    fakeNetwork().forecast({ windSpeed: 18 }).forecastFails();
    render(<App />);
    expect(await screen.findByText('Updated just now')).toBeInTheDocument();

    await vi.advanceTimersByTimeAsync(15 * 60_000);

    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t refresh. Showing the forecast from 15 min ago.');
    expect(within(await windNow()).getByText('18')).toBeInTheDocument();
  });
});

describe('a return visit', () => {
  const HOUR = 60 * 60_000;

  test('shows the last forecast for the Place at once, then the fresh one', async () => {
    fakeNetwork().forecast({ windSpeed: 18 });
    const { unmount } = render(<App />);
    await windNow();
    unmount();

    fakeNetwork().forecast({ windSpeed: 25 });
    render(<App />);

    // Straight away, before the network answers.
    expect(within(screen.getByRole('region', { name: 'Wind now' })).getByText('18')).toBeInTheDocument();
    expect(await within(await windNow()).findByText('25')).toBeInTheDocument();
  });

  test('does not show a forecast more than three hours old as the weather now', async () => {
    fakeNetwork().forecast({ windSpeed: 18 });
    const { unmount } = render(<App />);
    await windNow();
    unmount();

    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 3 * HOUR + 60_000);
    fakeNetwork().forecast({ windSpeed: 25 });
    render(<App />);

    expect(screen.queryByRole('region', { name: 'Wind now' })).not.toBeInTheDocument();
    expect(screen.getByText('Loading the forecast…')).toBeInTheDocument();
    expect(await within(await windNow()).findByText('25')).toBeInTheDocument();
  });

  test('choosing the Place already shown keeps its forecast on screen', async () => {
    fakeNetwork().forecast({ windSpeed: 18 }).search(NEWPORTS);
    render(<App />);
    await windNow();
    const search = screen.getByRole('combobox', { name: 'Search for a place' });
    await userEvent.type(search, 'Newport');
    await userEvent.click(await screen.findByRole('option', { name: 'Newport, Isle of Wight, England' }));
    await screen.findByRole('heading', { name: /Newport/ });
    await windNow();

    fakeNetwork().forecastHangs().search(NEWPORTS);
    await userEvent.type(search, 'Newport');
    await userEvent.click(await screen.findByRole('option', { name: 'Newport, Isle of Wight, England' }));

    expect(screen.getByRole('region', { name: 'Wind now' })).toBeInTheDocument();
    expect(screen.queryByText('Loading the forecast…')).not.toBeInTheDocument();
  });
});

test('when the first load fails, Retry tries again', async () => {
  fakeNetwork().forecastFails().forecast({ windSpeed: 18 });
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load the forecast for Southampton.');
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

  expect(within(await windNow()).getByText('18')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

describe('rain in the summary', () => {
  test('names the Rain Intensity and Rain Rate when it is raining', async () => {
    fakeNetwork().forecast({ windSpeed: 18, fallen: { precipitation: 1.1, rain: 1.1 } });
    render(<App />);

    expect(await windNow()).toHaveTextContent(/Breezy, gusting 27, from SW · Moderate rain, 4\.4 mm\/h/);
  });

  test('says snow when snow is falling', async () => {
    fakeNetwork().forecast({ fallen: { precipitation: 0.1, snowfall: 0.2 } });
    render(<App />);

    expect(await windNow()).toHaveTextContent(/· Light snow, 0\.6 mm\/h/);
  });

  test('adds nothing when it is dry', async () => {
    fakeNetwork().forecast({ windSpeed: 18 });
    render(<App />);

    expect(await windNow()).not.toHaveTextContent(/rain|snow|mm\/h/);
  });
});

test('the conditions line gives the Cloud Cover', async () => {
  fakeNetwork().forecast({ cloudCover: 100 });
  render(<App />);
  await windNow();

  expect(screen.getByText(/Overcast, 100% cloud, 9°C/)).toBeInTheDocument();
});

describe('using my location', () => {
  /** Answers the browser's location request with a position, or a GeolocationPositionError code. */
  function fakeLocation(answer: { latitude: number; longitude: number } | { code: 1 | 2 | 3 }) {
    const getCurrentPosition = vi.fn((found: PositionCallback, failed?: PositionErrorCallback | null) => {
      if ('code' in answer) failed?.({ code: answer.code, message: '', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError);
      else found({ coords: { ...answer, accuracy: 20 }, timestamp: Date.now() } as GeolocationPosition);
    });
    Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
    return getCurrentPosition;
  }

  test('shows the wind where I am, and remembers it', async () => {
    const net = fakeNetwork().forecast();
    fakeLocation({ latitude: 51.4545, longitude: -2.5879 });
    const { unmount } = render(<App />);
    await windNow();

    await userEvent.click(screen.getByRole('button', { name: 'Use my location' }));

    expect(await screen.findByRole('heading', { name: 'Your location' })).toBeInTheDocument();
    expect(screen.getByText('51.45°N, 2.59°W')).toBeInTheDocument();
    // Rounded to about 100 m: plenty for a forecast, and less to send.
    expect(net.forecastRequests().at(-1)?.searchParams.get('latitude')).toBe('51.455');
    expect(net.forecastRequests().at(-1)?.searchParams.get('longitude')).toBe('-2.588');

    unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Your location' })).toBeInTheDocument();
  });

  test('says so when I am outside the UK, and keeps the Place shown', async () => {
    fakeNetwork().forecast();
    fakeLocation({ latitude: 48.8566, longitude: 2.3522 });
    render(<App />);
    await windNow();

    await userEvent.click(screen.getByRole('button', { name: 'Use my location' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('You’re outside the UK, so the forecast is for a UK Place only.');
    expect(screen.getByRole('heading', { name: /Southampton/ })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('says so when location access is refused', async () => {
    fakeNetwork().forecast();
    fakeLocation({ code: 1 });
    render(<App />);
    await windNow();

    await userEvent.click(screen.getByRole('button', { name: 'Use my location' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Location access is turned off for this site.');
  });

  test('says so when the location can’t be found', async () => {
    fakeNetwork().forecast();
    fakeLocation({ code: 3 });
    render(<App />);
    await windNow();

    await userEvent.click(screen.getByRole('button', { name: 'Use my location' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t find your location.');
  });
});

describe('Gale-strength gusts in the next 48 hours', () => {
  // The fake forecast starts at 17:00 on Friday 18 December; hour i is i hours after midnight.
  const galeBetween = (...runs: [number, number][]) => (i: number) => (runs.some(([a, b]) => i >= a && i <= b) ? 30 : 10);

  test('says when gusts reach Gale strength', async () => {
    fakeNetwork().forecast({ hourlySpeed: galeBetween([20, 22], [46, 49]) }); // Gusts are 1.5 × the Wind Speed
    render(<App />);
    await windNow();

    expect(screen.getByText('Gusts at Gale strength Fri 20:00–23:00, Sat 22:00–Sun 02:00')).toBeInTheDocument();
  });

  test('says nothing about them on a gentler day', async () => {
    fakeNetwork().forecast({ hourlySpeed: () => 10 });
    render(<App />);
    await windNow();

    expect(screen.queryByText(/Gale strength/)).not.toBeInTheDocument();
  });
});

describe('feels like', () => {
  test('the conditions line says what the temperature feels like', async () => {
    fakeNetwork().forecast({ cloudCover: 100, temperature: 6.8, feelsLike: 2.4 });
    render(<App />);
    await windNow();

    expect(screen.getByText(/Overcast, 100% cloud, 7°C, feels like 2°C/)).toBeInTheDocument();
  });

  test('leaves it out when it feels the same as it is', async () => {
    fakeNetwork().forecast({ temperature: 6.8, feelsLike: 7.2 });
    render(<App />);
    await windNow();

    expect(screen.getByText(/7°C/)).not.toHaveTextContent(/feels like/);
  });
});

test('shows sunrise and sunset at the Place', async () => {
  fakeNetwork().forecast();
  render(<App />);
  await windNow();

  expect(screen.getByText('Sunrise 08:03, sunset 16:04')).toBeInTheDocument();
});

test('the raver dresses for the temperature', async () => {
  fakeNetwork().forecast({ temperature: 24 });
  const { unmount } = render(<App />);
  expect(await screen.findByRole('img', { name: /shorts/ })).toBeInTheDocument();
  unmount();

  fakeNetwork().forecast({ temperature: -2 });
  render(<App />);
  expect(await screen.findByRole('img', { name: /coat, scarf, earmuffs and mittens/ })).toBeInTheDocument();
});

test('the raver puts up an umbrella when it is raining, and not for snow', async () => {
  fakeNetwork().forecast({ fallen: { precipitation: 1.1, rain: 1.1 } });
  const { unmount } = render(<App />);
  expect(await screen.findByRole('img', { name: /under an umbrella/ })).toBeInTheDocument();
  unmount();

  fakeNetwork().forecast({ fallen: { precipitation: 0.1, snowfall: 0.2 } });
  render(<App />);
  expect(await screen.findByRole('img', { name: /^Raver/ })).not.toHaveAccessibleName(/umbrella/);
});

test('in a gale, the raver’s umbrella blows inside out', async () => {
  fakeNetwork().forecast({ windSpeed: 45, fallen: { precipitation: 1.1, rain: 1.1 } });
  render(<App />);
  expect(await screen.findByRole('img', { name: /umbrella blown inside out/ })).toBeInTheDocument();
});

test('in the snow, the raver wears a woolly hat', async () => {
  fakeNetwork().forecast({ temperature: -1, fallen: { precipitation: 0.1, snowfall: 0.2 } });
  render(<App />);
  expect(await screen.findByRole('img', { name: /woolly hat/ })).toBeInTheDocument();
});
