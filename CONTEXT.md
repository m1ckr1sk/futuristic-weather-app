# Futuristic Weather

A personal, wind-focused weather app. It shows what the wind is doing at a chosen place now and over the coming days.

## Language

**Place**:
Somewhere whose weather can be looked up, identified by its coordinates. A name alone does not identify a Place, because many share one.
_Avoid_: Location, city

**Current Conditions**:
The weather provider's latest estimate of the weather at a Place now.
_Avoid_: Forecast, latest forecast

**Forecast Hour**:
The predicted weather at a Place for one hour, expressed in that Place's local time.
_Avoid_: Day, step, entry

**Wind Speed**:
The sustained speed of the wind, excluding its short peaks.
_Avoid_: Wind (as a number)

**Gust**:
The speed of the wind's short peaks, always reported separately from Wind Speed.
_Avoid_: Max wind

**Wind Direction**:
The direction the wind blows from. A south-westerly comes from the south-west.
_Avoid_: Heading, bearing
