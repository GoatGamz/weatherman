import { weatherIcon } from "../utils/weatherIcons.js";

export default function WeatherIcon({ code, day, labeled = false }) {
  const icon = weatherIcon(code, day);
  if (icon === "Fog") return <svg width="1em" height="1em" viewBox="0 0 24 24"
    role="img" aria-label="Fog" aria-hidden={labeled} style={{ verticalAlign: "-.14em" }}>
    <path d="M5 11a3.5 3.5 0 0 1 2-6.4A5.5 5.5 0 0 1 17 6a3 3 0 0 1 2 5Z" fill="currentColor" opacity=".85" />
    <path d="M2 14h14m3 0h3M5 17.5h15M2 21h6m3 0h6"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>;
  return <span className="weather-symbol">{icon}</span>;
}
