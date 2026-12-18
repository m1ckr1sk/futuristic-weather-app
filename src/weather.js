import React, { useState, useEffect } from 'react';
import './weather.css';
import WindSpeedGraph from './windSpeedGraph';

const Weather = ({ location, days }) => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${location}&appid=${process.env.REACT_APP_OPENWEATHER_KEY}`)
            .then(response => response.json())
            .then(data => {
                setWeather(data);
                setLoading(false);
            });
    }, [location, days]);

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="weather">
            <h1>Weather in {location} at {weather.list[days].dt_txt}</h1>
            <p>Temperature: {Math.round(weather.list[days].main.temp - 273.15)}°C</p>
            <p>Condition: {weather.list[days].weather[0].description}</p>
            <p>Wind: {(weather.list[days].wind.speed * 2.237).toFixed(2)} mph</p>
            <WindSpeedGraph data={weather.list.slice(0, 8)} />
        </div>
    );
};

export default Weather;