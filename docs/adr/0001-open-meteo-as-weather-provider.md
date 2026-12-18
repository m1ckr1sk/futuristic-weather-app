# Open-Meteo as the weather provider

The app is a static site with no server, so any API key it used would be visible to visitors. We replaced OpenWeather with Open-Meteo, which needs no key, allows direct browser calls, and provides hourly Wind Speed, Gust and Wind Direction, where the OpenWeather endpoint we used only had 3-hour steps.

## Consequences

- The free tier is for non-commercial use only, with fewer than 10,000 calls a day. Adding advertising or subscriptions would mean paying or changing provider.
- The data is licensed under CC-BY 4.0, so the app must show a credit to Open-Meteo.
