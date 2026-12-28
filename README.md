# Futuristic Weather

A personal, wind-focused weather app for anywhere in the UK, live at [weather.whatthe.uk](https://weather.whatthe.uk). It shows the wind now, the next 48 hours and each day's peak over the coming week, in a neon "Slipstream" style.

## What's on the screen

- **The wind now**: speed, gusts and direction, coloured by Wind Band (Calm, Breezy, Strong, Gale), in mph, knots, km/h or m/s.
- **The conditions**: the sky, Cloud Cover and temperature, with what it feels like when wind chill makes a difference, and today's sunrise and sunset.
- **The background** moves with the weather. Streaks blow the way the wind is going, rain or snow falls at the current rate, and clouds drift across in proportion to the cloud cover. The sky follows sunrise and sunset at the Place, blue by day, glowing at dusk and black at night, and greys over as the cloud thickens.
- **The raver**, a cartoon with green hair horns and a flag jumper, dresses for the temperature. When freezing he wears a parka, scarf and headphones and shivers hard. When warm he wears shorts and wraparound shades and dances. In the rain he holds an umbrella with an ant on it, which blows inside out in a gale. When it snows he wears a woolly hat that squashes his horns. His hair blows with the wind. Now and then he breaks into a rave antic: devil horns, a glowstick (more often at night), a whistle, a pogo or a twitch. With reduced motion turned on, he keeps still.
- **The next 48 hours** as a graph of wind speed and gusts, with strips for wind direction, cloud and rain. Hours when gusts reach Gale strength are shaded, and listed above the graph.
- **The Daily Peak** wind for each of the next seven days.
- A **UK map** with the Place pinned, a search for any UK Place, and a **Use my location** button. The chosen Place is remembered. Your location is rounded to about 100 m and only sent to Open-Meteo for the forecast. It's shown by its coordinates, as Open-Meteo can't name a position.

The last forecast for each of the five most recent Places is kept in the browser. It shows at once when you come back, then is refreshed. Forecasts more than three hours old aren't shown.

The words used in the code (Place, Forecast Hour, Gust, Wind Band, Daily Peak, Cloud Cover, Daylight and so on) are defined in [CONTEXT.md](CONTEXT.md). Decisions are recorded in [docs/adr](docs/adr).

## Running it

You need Node.js 24.

```sh
npm install
npm run dev          # http://localhost:3000
npm test             # unit and screen tests, in watch mode (npm test -- --run for a single run)
npm run test:e2e     # browser checks with Playwright (first: npx playwright install chromium)
npm run typecheck
npm run build        # type-check and build the static site into dist/
```

No API key is needed. Weather and place search come from [Open-Meteo](https://open-meteo.com/) (free for non-commercial use, data under CC BY 4.0). The UK outline is generated from [Natural Earth](https://www.naturalearthdata.com/) by `scripts/uk-outline.mjs`. The Exo 2 font is served from the site itself, not Google Fonts. It's in `src/fonts`, under the SIL Open Font License (`src/fonts/OFL.txt`).

While running `npm run dev`, add `?antic=horns` (or `glowstick`, `whistle`, `pogo`, `twitch`) to the address to hold the raver in that antic, or `?antic=none` to stop the random ones. This only works in development.

## Tests

- **Vitest** (`src/**/*.test.ts(x)`) tests the rules, the Open-Meteo adapter with `fetch` faked, and the whole screen in jsdom with the network faked (`src/test/fakeNetwork.ts`). It runs at most four test files at once, because starting more jsdom workers together can fail with "failed to find the current suite". If that message still appears, stop any running dev server and try again.
- **Playwright** (`e2e/`) opens the app in Chromium on desktop and phone sizes, with Open-Meteo faked, and checks each outfit, day, dusk and night, rain, a gale, snow, every antic and the location button. Each scene asserts what's shown, checks that nothing logs an error, and compares a screenshot. They run with reduced motion, which draws the background once instead of animating it, and the background is hidden from screenshots. The committed screenshots are from Windows. CI skips the screenshot comparison, because fonts render differently on Linux, but runs the rest. After an intended change to the look, run `npx playwright test --update-snapshots` and check the new images before committing them.

Pull requests run typecheck, both test suites, the build and a compile of the Bicep template (the **Check** workflow).

## Deploying

Pushing to `master` runs the **Deploy** workflow. It:

1. Tests and builds the app.
2. Builds the image in the shared Azure Container Registry, stamping the commit into `/version.txt`.
3. Deploys it as the container app `futuristic-weather-dev` in `rg-futuristic-weather-dev`, on the shared Container Apps environment.
4. Waits until `/version.txt` returns the new commit three times in a row, so the run only passes once the new version is the one serving. The address is in the run's summary.

The environment, registry and the identity that pulls the image come from the [shared-infrastructure](https://github.com/m1ckr1sk/shared-infrastructure) repository, where this app is listed in `apps.json` as `futuristic-weather`. The container app scales to zero when nobody is using it, so the first visit after a quiet spell takes a few seconds.

To try the production image locally:

```sh
docker build -t futuristic-weather --build-arg VERSION=local-test .
docker run --rm -p 8080:8080 futuristic-weather   # http://localhost:8080, version at /version.txt
```
