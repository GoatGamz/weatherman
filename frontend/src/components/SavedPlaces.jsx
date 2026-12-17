import { useEffect, useState } from "react";
import { getCurrentWeather } from "../services/weatherApi.js";
import WeatherIcon from "./WeatherIcon.jsx";
import "./SavedPlaces.css";

function PlaceCard({ place, units, openPlace, change, last, busy }) {
  const [weather, setWeather] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    setWeather(null);
    getCurrentWeather(place, units, controller.signal).then(setWeather).catch(() => {
      if (!controller.signal.aborted) setWeather({ error: true });
    });
    return () => controller.abort();
  }, [place.latitude, place.longitude, units]);

  function move(offset) {
    change("PUT", { ...place, position: place.position + offset });
  }

  return (
    <article className="place-card" data-sky={weather?.is_day === false ? "night" :
      weather?.weather_code >= 45 ? "rain" : weather?.weather_code >= 2 ? "cloudy" : "clear"}>
      <button className="place-open" onClick={() => openPlace(place)}>
        <span><b>{place.name}</b>{[place.region, place.country].filter(Boolean).join(", ")}</span>
        {!weather ? "Loading…" : weather.error ? "Weather unavailable" : <>
          <span className="place-temp">{Math.round(weather.temperature)}{weather.units.temperature}</span>
          <span><WeatherIcon code={weather.weather_code} day={weather.is_day} labeled /> {weather.condition}</span>
          <span>H: {Math.round(weather.high)}° · L: {Math.round(weather.low)}°</span>
        </>}
      </button>
      <div className="place-actions">
        <button disabled={busy || !place.position} onClick={() => move(-1)}>↑ Move up</button>
        <button disabled={busy || last} onClick={() => move(1)}>↓ Move down</button>
        <button disabled={busy} onClick={() => {
          if (window.confirm(`Remove ${place.name} from saved places?`)) change("DELETE", place);
        }}>Remove</button>
      </div>
    </article>
  );
}

export default function SavedPlaces({ places, ...props }) {
  return <main>
    <h1>Saved places</h1>
    {!places ? <p>Loading places…</p> : !places.length ?
      <p>Use the pin on Home to save a place.</p> :
      <div className="places-grid">{places.map((place, index) =>
        <PlaceCard key={place.id} place={place} last={index === places.length - 1} {...props} />
      )}</div>}
  </main>;
}
