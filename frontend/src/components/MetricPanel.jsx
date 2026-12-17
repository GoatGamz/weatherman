import { useEffect, useState, useLayoutEffect, useRef } from "react";
import { metric } from "../utils/metric.js";
import { sunTimes } from "../utils/sunTimes.js";
import HourChart from "./HourChart.jsx";
import WeatherIcon from "./WeatherIcon.jsx";
import { CONDITIONS } from "../utils/weatherConditions.js";
import { formatDate } from "../utils/formatDate.js";

export default function MetricPanel({ name, nextHour, trigger, day, dayHours, loading, dayError, weather, daily, air, hourly, close }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const tile = trigger.closest(".forecast-day, .widget") ?? trigger;
    const padding = document.body.style.paddingBottom;
    function position() {
      if (innerWidth < 640) return;
      const rect = tile.getBoundingClientRect();
      const width = dialog.offsetWidth;
      const gap = 10;
      const lastLeft = innerWidth - width - 16;
      const lastTop = innerHeight - dialog.offsetHeight - 16;
      let left = rect.right + gap;
      let top = Math.max(16, Math.min(rect.top, lastTop));
      let origin = "left top";
      if (left > lastLeft) {
        left = rect.left - width - gap;
        origin = "right top";
      }
      if (left < 16) {
        left = Math.max(16, Math.min(rect.left, lastLeft));
        origin = "center top";
        // Make room below even the last tile, without sliding over it.
        const shift = rect.bottom + gap - lastTop;
        if (shift > 0) {
          document.body.style.paddingBottom = innerHeight + "px";
          window.scrollBy(0, Math.ceil(shift));
        }
        top = Math.max(16, tile.getBoundingClientRect().bottom + gap);
      }
      dialog.style.setProperty("--pop-left", left + "px");
      dialog.style.setProperty("--pop-top", top + "px");
      dialog.style.setProperty("--pop-origin", origin);
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(dialog);
    observer.observe(tile);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
      document.body.style.paddingBottom = padding;
      dialog.close();
    };
  }, [trigger]);
  const dailyUnits = weather.units.temperature;
  if (day) {
    const detailHours = Array.isArray(dayHours) ? dayHours : [];
    const dateHours = detailHours.filter(hour => hour.time.startsWith(day.date)).slice(0, 24);
    const dateTemps = dateHours.map(hour => hour.temperature);
    const date = new Date(day.date + "T00:00:00Z");
    const weekday = date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
    const rain = day.precipitation_mm ?? day.rain_mm ?? day.precipitation ?? null;
    const unit = dailyUnits === "°F" ? "°F" : "°C";
    return <dialog ref={ref} role="dialog" aria-labelledby="metric-name" className="metric-panel"
      onKeyDown={event => { if (event.key === "Tab") event.preventDefault(); }}
      onCancel={close} onClick={event => { if (event.target === ref.current) close(); }}>
      <div>
        <button aria-label="Close details" onClick={close}>×</button>
        <h2 id="metric-name">{weekday}, {formatDate(day.date)}</h2>
        <p><WeatherIcon code={day.weather_code} day /> {CONDITIONS[day.weather_code] ?? "Weather conditions"}</p>
        <p>High {Math.round(day.high)}{unit} · Low {Math.round(day.low)}{unit}</p>
        {(day.rain_chance != null || rain != null) && <p>{day.rain_chance != null && `Rain chance ${day.rain_chance}%`}{day.rain_chance != null && rain != null && " · "}{rain != null && `${rain} mm rain`}</p>}
        {(day.wind_speed_10m_max != null || day.wind_gusts_10m_max != null) && <p>{day.wind_speed_10m_max != null && `Wind max ${(day.wind_speed_10m_max / (dailyUnits === "°F" ? 1.609344 : 1)).toFixed(1)} ${dailyUnits === "°F" ? "mph" : "km/h"}`}{day.wind_speed_10m_max != null && day.wind_gusts_10m_max != null && " · "}{day.wind_gusts_10m_max != null && `Gusts ${(day.wind_gusts_10m_max / (dailyUnits === "°F" ? 1.609344 : 1)).toFixed(1)} ${dailyUnits === "°F" ? "mph" : "km/h"}`}</p>}
        {(day.uv_index_max != null || day.sunrise || day.sunset) && <p>{day.uv_index_max != null && `UV max ${day.uv_index_max.toFixed(1)}`}{day.uv_index_max != null && (day.sunrise || day.sunset) && " · "}{day.sunrise && `Sunrise ${new Date(day.sunrise).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}`}{day.sunrise && day.sunset && " · "}{day.sunset && `Sunset ${new Date(day.sunset).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}`}</p>}
        {loading ? <p role="status">Loading…</p> : dayError ? <p role="status">Hourly forecast is unavailable for this date. Try again later.</p>
          : dateHours.length ? <HourChart values={dateTemps} hours={dateHours} label={weekday + " temperature over 24 hours"} />
            : <p role="status">No hourly readings are available for this date.</p>}
      </div>
    </dialog>;
  }
  return <dialog ref={ref} role="dialog" aria-labelledby="metric-name" className="metric-panel"
    onKeyDown={event => {
      // The close button is the only focusable control inside this sheet.
      if (event.key === "Tab") event.preventDefault();
    }}
    onCancel={close} onClick={event => { if (event.target === ref.current) close(); }}>
    <div>
      <button aria-label="Close details" onClick={close}>×</button>
      <h2 id="metric-name">{name === "Air quality" ? "US AQI" : name}</h2>
      {name === "Sunrise & sunset"
        ? <SunDetails daily={daily} timeZone={weather.timezone} />
        : <MetricDetails {...{ name, weather, daily, air, hourly, nextHour }} />}
    </div>
  </dialog>;
}

function MetricDetails({ name, weather, daily, air, hourly, nextHour }) {
  const { hours, values, format, value, current, high, low, peakTime, explanation, wind, gusts } = metric(name, weather, daily, air, hourly);
  const available = values.filter(Number.isFinite);
  return <>
    <strong>{value}</strong>
    {nextHour != null && <p>Next hour · {nextHour.toFixed(2)} mm</p>}

    <h3>Next 24 hours</h3>

    <HourChart values={values} hours={hours} label={name + " over 24 hours"} format={format} />
    <div className="axis-labels"><span>{available.length ? format(Math.min(...available)) : "—"}</span>
      <span>{available.length ? format(Math.max(...available)) : "—"}</span></div>
    <div className="axis">{hours.map((hour, i) => i % 6 === 0 || i === 23 ?
      <time key={i}>{hour.time.slice(11, 16)}</time> : null)}</div>
    <div className="metric-stats">
      <div><small>Now</small><strong>{current}</strong></div>
      <div><small>Next 24h high</small><strong>{high}</strong></div>
      <div><small>Next 24h low</small><strong>{low}</strong></div>
      <div><small>Peak at</small><strong>{peakTime}</strong></div>
      {name === "Wind" && <div><small>Direction · gusts</small><strong>{wind} · {gusts}</strong></div>}
    </div>
    <p>{explanation}</p>
  </>;
}

function SunDetails({ daily, timeZone }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const sun = sunTimes(daily?.days, timeZone, now);
  if (!sun) return <p>{daily ? "Sun times unavailable." : "Loading sun times…"}</p>;
  return <>
    <p>Sunrise · {sun.rise}</p>
    <p>Sunset · {sun.set}</p>
    <p>Day length · {sun.length}</p>
    <h3>Golden hours</h3>
    <p>Morning · {sun.morning}</p>
    <p>Evening · {sun.evening}</p>
    <p>{sun.next}</p>
  </>;
}
