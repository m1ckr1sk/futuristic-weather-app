# Futuristic Weather

A personal, wind-focused weather app. It shows what the wind is doing at a chosen place now and over the coming days.

## Language

**Place**:
Somewhere in the United Kingdom whose weather can be looked up, identified by its coordinates. A name alone does not identify a Place, because many share one.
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

**Wind Band**:
One of four named strengths, set by Wind Speed alone and grouped from the Beaufort scale: calm (0-3), breezy (4-5), strong (6-7) and gale (8 and above).
_Avoid_: Severity, warning level

**Daily Peak**:
The highest Wind Speed and the highest Gust across one whole calendar day at a Place. The two may come from different hours.
_Avoid_: Daily max, daily average

**Rain Rate**:
How fast rain or snow is falling at a Place, in millimetres of water per hour. Snow counts by the water it would melt to.
_Avoid_: Precipitation, rainfall (for a rate)

**Rain Intensity**:
One of three named strengths, set by Rain Rate: light (under 2.5 mm/h), moderate (2.5 to 10 mm/h) and heavy (over 10 mm/h). No Rain Intensity applies when nothing is falling.
_Avoid_: Rain band (confusable with Wind Band)

**Cloud Cover**:
The share of the sky at a Place covered by cloud, as a percentage. The sky's description, such as overcast or partly cloudy, comes from the weather service, not from Cloud Cover.
_Avoid_: Cloudiness, cloud amount

**Daylight**:
How light the sky is at a Place right now, from night to full day, set by the time against that day's sunrise and sunset. It rises through the twilight around sunrise and falls through the twilight around sunset.
_Avoid_: Brightness, time of day (for the measure)

**Feels Like**:
The temperature it feels like at a Place, once wind chill and humidity are taken into account, as the weather service reports it. Shown beside the temperature only when the two differ.
_Avoid_: Apparent temperature, wind chill (for the figure shown)
