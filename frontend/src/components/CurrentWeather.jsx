import { useState } from "react";
import { weatherAlerts } from "../utils/weatherAlerts.js";
import Forecast from "./Forecast.jsx";
import { weatherIcon } from "../utils/weatherIcons.js";

export default function CurrentWeather({ place, weather, hourly, daily, air }) {
  const { temperature, condition, high, low } = weather;
  const [dismissed, setDismissed] = useState(false);
  const alerts = weatherAlerts(daily, weather.units.temperature);
  return (
    <>
      {!dismissed && alerts.length > 0 && <div className="alert-strip" role="status"
        data-severe={alerts.some(alert => alert.severe)}>
        <span>Today’s forecast · {alerts.map(alert => alert.reason).join(" · ")}</span>
        <button aria-label="Dismiss forecast alert" onClick={() => setDismissed(true)}>×</button>
      </div>}
      <section className="hero">
        <div className="place-context">
          📍 {place.country || "Current weather"}
        </div>
        <h1>{[place.name, place.region].filter(Boolean).join(", ")}</h1>
        <div className="temperature">{Math.round(temperature)}°</div>
        <div className="condition">
          <span aria-hidden="true">{weatherIcon(weather.weather_code, weather.is_day)}</span> {condition}
        </div>
        <div>H: {Math.round(high)}° · L: {Math.round(low)}°</div>
      </section>
      <Forecast air={air} weather={weather} hourly={hourly} daily={daily} />
    </>
  );
}
