import { useEffect, useState } from "react";
import { getHistory, errorMessage } from "../services/weatherApi.js";
import WeatherIcon from "./WeatherIcon.jsx";
import { formatDate } from "../utils/formatDate.js";
import "./Calendar.css";

const iso = date => date.toISOString().slice(0, 10);

function useHistory(place, units, start, end) {
  const [result, setResult] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    setResult({});
    getHistory(place, units, start, end, controller.signal)
      .then(days => setResult({ days, units, start, end }))
      .catch(err => {
        if (!controller.signal.aborted) setResult({ error: errorMessage(err) });
      });
    return () => controller.abort();
  }, [place, units, start, end]);
  if (result.days && (result.units !== units || result.start !== start || result.end !== end)) return {};
  return result;
}

function Reading({ day, units }) {
  return <span><WeatherIcon code={day.weather_code} day={true} /> High {day.high}{units} · Low {day.low}{units} · {day.precipitation_mm} mm precipitation</span>;
}

export function LastYear({ today, place, units }) {
  // Use February 28 when the previous year has no February 29.
  const date = new Date(today);
  date.setUTCFullYear(date.getUTCFullYear() - 1);
  if (today.endsWith("02-29")) date.setUTCDate(0);
  const key = iso(date);
  const { days, error } = useHistory(place, units, key, key);
  return <div className="last-year">
    <strong>This day last year</strong> · {formatDate(key)}<br />
    {days?.[key] ? <Reading day={days[key]} units={units === "fahrenheit" ? "°F" : "°C"} />
      : days || error ? "No archive reading available" : "Loading…"}
  </div>;
}

export default function Calendar({ place, units, today }) {
  const yesterday = iso(new Date(Date.parse(today) - 86400000));
  const [selected, setSelected] = useState(yesterday);
  const [year, month] = selected.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const last = new Date(Date.UTC(year, month, 0));
  const end = iso(last) > yesterday ? yesterday : iso(last);
  const { days, error } = useHistory(place, units, iso(first), end);
  const previous = iso(new Date(Date.UTC(year, month - 1, 0)));
  const next = iso(new Date(Date.UTC(year, month, 1)));

  return <main className="calendar">
    <h1>Calendar &amp; history</h1>
    <p>📍 {[place.name, place.region].filter(Boolean).join(", ")}</p>
    <div className="month-tools">
      <button aria-label="Previous month" disabled={previous < "1940-01-01"} onClick={() => setSelected(previous)}>‹</button>
      <strong>{first.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</strong>
      <button aria-label="Next month" disabled={next > yesterday} onClick={() => setSelected(next)}>›</button>
      <input type="date" aria-label="History date" min="1940-01-01" max={yesterday}
        key={selected} defaultValue={selected} onChange={event => {
          if (event.target.value && event.target.validity.valid) setSelected(event.target.value);
        }} />
    </div>
    <p className="reading" role="status">
      <b>{formatDate(selected)}</b>{" "}
      {error || (!days ? "Loading…" : days[selected] ?
        <Reading day={days[selected]} units={units === "fahrenheit" ? "°F" : "°C"} /> :
        "Archive reading unavailable. Recent days may take a few days to appear.")}
    </p>
    <div className="month-grid">
      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <b key={day}>{day}</b>)}
      {Array.from({ length: last.getUTCDate() }, (_, i) => {
        const key = iso(new Date(Date.UTC(year, month - 1, i + 1)));
        const day = days?.[key];
        return <button key={key} disabled={key > yesterday} aria-pressed={key === selected}
          style={i === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
          onClick={() => setSelected(key)}>
          {i + 1}
          {day && <><span><WeatherIcon code={day.weather_code} day={true} /></span>
            <strong>{Math.round(day.high)}°</strong>{" "}<span>{Math.round(day.low)}°</span></>}
        </button>;
      })}
    </div>
  </main>;
}
