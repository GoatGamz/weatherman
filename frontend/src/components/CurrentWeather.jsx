import { weatherIcon } from "../utils/weatherIcons.js";

export default function CurrentWeather({ place, weather }) {
  const { temperature, condition, high, low, feels_like, humidity, wind_speed, units } = weather;
  return (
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
      <dl>
        <div><dt>Feels like</dt><dd>{Math.round(feels_like)}°</dd></div>
        <div><dt>Humidity</dt><dd>{humidity}%</dd></div>
        <div><dt>Wind</dt><dd>{wind_speed} <small>{units.wind_speed}</small></dd></div>
      </dl>
    </section>
  );
}
