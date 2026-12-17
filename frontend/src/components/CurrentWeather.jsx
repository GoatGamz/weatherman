import Weatherman from "./Weatherman.jsx";
import { LastYear } from "./Calendar.jsx";
import { useState } from "react";
import { whatToWear } from "../utils/whatToWear.js";
import { weatherAlerts } from "../utils/weatherAlerts.js";
import Forecast from "./Forecast.jsx";
import { weatherIcon } from "../utils/weatherIcons.js";

export default function CurrentWeather({ layout, place, weather, hourly, daily, air, units }) {
  const { temperature, condition, high, low } = weather;
  const [dismissed, setDismissed] = useState(false);
  const alerts = weatherAlerts(daily, weather.units.temperature);
  const visible = layout.order.filter(name => !layout.hidden.includes(name));
  const extras = {
    Character: <div className="guide">
      <div className="speech">
        {alerts[0] && <strong>{alerts[0].reason}. </strong>}
        {whatToWear(weather, hourly?.error ? null : hourly)}
      </div>
      <Weatherman weather={weather} />
    </div>,
    "Last year": daily?.days && <LastYear place={place} units={units} today={daily.days[0].date} />,
  };
  const hero = [];
  if (visible[0] === "Character") hero.push(visible.shift());
  if (visible[0] === "Last year") hero.push(visible.shift());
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
        {hero.map(name => <div key={name}>{extras[name]}</div>)}
      </section>
      <Forecast visible={visible} extras={extras} place={place} air={air} weather={weather} hourly={hourly} daily={daily} />
    </>
  );
}
