# Futuristic Weather

A personal, wind-focused weather app for anywhere in the UK. It shows the wind now, the next 48 hours and each day's peak over the coming week, in a neon "Slipstream" style.

The words used in the code (Place, Forecast Hour, Gust, Wind Band, Daily Peak and so on) are defined in [CONTEXT.md](CONTEXT.md). Decisions are recorded in [docs/adr](docs/adr).

## Running it

You need Node.js 20 or later.

```sh
npm install
npm run dev        # http://localhost:3000
npm test           # tests, in watch mode (npm test -- --run for a single run)
npm run build      # type-check and build the static site into dist/
```

No API key is needed. Weather and place search come from [Open-Meteo](https://open-meteo.com/) (free for non-commercial use, data under CC BY 4.0). The UK outline is generated from [Natural Earth](https://www.naturalearthdata.com/) by `scripts/uk-outline.mjs`.

## Deploying

Pushing to `master` runs the **Deploy** workflow. It tests and builds the app, builds the image in the shared Azure Container Registry, and deploys it as the container app `futuristic-weather-dev` in `rg-futuristic-weather-dev`, on the shared Container Apps environment. The address is in the workflow run's summary.

The environment, registry and the identity that pulls the image come from the [shared-infrastructure](https://github.com/m1ckr1sk/shared-infrastructure) repository, where this app is listed in `apps.json` as `futuristic-weather`. The container app scales to zero when nobody is using it, so the first visit after a quiet spell takes a few seconds.

To try the production image locally:

```sh
docker build -t futuristic-weather .
docker run --rm -p 8080:8080 futuristic-weather   # http://localhost:8080
```
