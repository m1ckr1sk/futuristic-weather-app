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
