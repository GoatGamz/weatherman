import Weatherman from "./Weatherman.jsx";
import { LastYear } from "./Calendar.jsx";
import { useState } from "react";
import { whatToWear } from "../utils/whatToWear.js";
import { weatherAlerts, alertDisplay } from "../utils/weatherAlerts.js";
import Forecast from "./Forecast.jsx";
import WeatherIcon from "./WeatherIcon.jsx";

export default function CurrentWeather({ layout, place, weather, hourly, daily, air, units }) {
  const { temperature, condition, high, low } = weather;
  const [dismissed, setDismissed] = useState(null);
  const alerts = weatherAlerts(daily, weather.units.temperature);
  const visible = layout.order.filter(name => !layout.hidden.includes(name));
  const reasons = alerts.map(alert => alert.reason).join(" · ");
  const display = alertDisplay(alerts, visible.includes("Character"), dismissed === reasons);
  const severe = alerts.some(alert => alert.severe);
  const close = <button aria-label={alerts.length ? "Dismiss forecast alert" : "Dismiss tip"}
    onClick={() => setDismissed(reasons)}>×</button>;
  const extras = {
    Character: <div className="guide">
      {display && <div className="speech" role="status" data-mode={display} data-severe={severe}>
        {close}
        {display === "bubble" ? <strong>⚠ Today · {reasons}</strong>
          : whatToWear(weather, Array.isArray(hourly) ? hourly.slice(-24) : null)}
      </div>}
      <Weatherman weather={weather} />
    </div>,
    "Last year": daily?.days && <LastYear place={place} units={units} today={daily.days[0].date} />,
  };
  const hero = [];
  if (visible[0] === "Character") hero.push(visible.shift());
  if (visible[0] === "Last year") hero.push(visible.shift());
  return (
    <>
      {display === "banner" && <div className="alert-strip" role="status" data-severe={severe}>
        <span>Today’s forecast · {reasons}</span>{close}
      </div>}
      <section className="hero">

        {hero.includes("Character") && <div>{extras.Character}</div>}
        <div className="place-context">
          📍 {place.country || "Current weather"}
        </div>
        <h1>{[place.name, place.region].filter(Boolean).join(", ")}</h1>
        <div className="temperature">{Math.round(temperature)}°</div>
        <div className="condition">
          <span aria-hidden="true"><WeatherIcon code={weather.weather_code} day={weather.is_day} labeled /></span> {condition}
        </div>
        <div>H: {Math.round(high)}° · L: {Math.round(low)}°</div>
        {hero.filter(name => name !== "Character").map(name => <div key={name}>{extras[name]}</div>)}
      </section>
      <Forecast visible={visible} extras={extras} place={place} air={air} weather={weather} hourly={hourly} daily={daily} />
    </>
  );
}
