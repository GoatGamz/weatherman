import { weatherIcon } from "../utils/weatherIcons.js";

export default function WeatherIcon({ code, day, labeled = false }) {
  const fog = code === 45 || code === 48;
  return <>
    <span className="weather-symbol">{weatherIcon(code, day)}</span>
    {fog && !labeled && <small className="fog-label">Fog</small>}
  </>;
}
