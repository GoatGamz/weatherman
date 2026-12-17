import { defaults } from "./LayoutEditor.jsx";
import { Fragment } from "react";
import Rain from "./Rain.jsx";
import AirQuality from "./AirQuality.jsx";
import WeatherIcon from "./WeatherIcon.jsx";
import { whatToWear } from "../utils/whatToWear.js";
import "./Forecast.css";

// Open-Meteo times are already local to the destination.
function clock(time, minutes = false) {
  if (!time) return "—";
  const hour = Number(time.slice(11, 13));
  return (hour % 12 || 12) + (minutes ? time.slice(13, 16) : "") + (hour < 12 ? " AM" : " PM");
}

function chance(value) {
  return <span className="chance" aria-label={value == null ? "Rain chance unavailable" : `Rain chance ${value}%`}>
    {value == null ? "—" : value + "%"}
  </span>;
}

function Hourly({ hours }) {
  const temps = hours.map(hour => hour.temperature);
  const low = Math.min(...temps);
  const high = Math.max(...temps);
  const y = temp => high === low ? 46 : 80 - (temp - low) * 66 / (high - low);
  return (
    <>
    <div className="chart-label">Temperature {Math.round(low)}° – {Math.round(high)}° · Blue bars show rain chance</div>
    <div className="hours" role="region" aria-label="Hourly forecast" tabIndex={0}>
      <svg className="hour-chart" viewBox="0 0 1248 100" role="img" aria-label="Hourly temperature and rain chance">
        {hours.map((hour, i) => <rect key={hour.time} x={i * 52 + 8}
          y={100 - (hour.rain_chance ?? 0)} width="32" height={hour.rain_chance ?? 0} rx="4" fill="#72caff" />)}
        <polyline points={temps.map((temp, i) => [i * 52 + 24, y(temp)].join(",")).join(" ")}
          fill="none" stroke="#ffe08b" strokeWidth="3" strokeLinejoin="round" />
        {temps.map((temp, i) => <circle key={i} cx={i * 52 + 24} cy={y(temp)} r="4" fill="white" />)}
      </svg>
      {hours.map((hour, index) => (
        <div key={hour.time} className="hour">
          <time dateTime={hour.time}>{index ? clock(hour.time) : "Now"}</time>
          <span className="wx-icon"><WeatherIcon code={hour.weather_code} day={hour.is_day} /></span>
          <strong>{Math.round(hour.temperature)}°</strong>
          {chance(hour.rain_chance)}
        </div>
      ))}
    </div>
    </>
  );
}

function Daily({ days }) {
  const min = Math.min(...days.map(day => day.low));
  const max = Math.max(...days.map(day => day.high));
  const scale = 100 / (max - min || 1);
  return (
    <div className="days">
      {days.map((day, index) => (
        <div key={day.date} className="forecast-day">
          <time dateTime={day.date}>{index === 0 ? "Today" :
            new Date(day.date).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}</time>
          <span className="wx-icon"><WeatherIcon code={day.weather_code} day={true} /></span>
          {chance(day.rain_chance)}
          <span>{Math.round(day.low)}°</span>
          <div className="range" aria-hidden="true">
            <i style={{ left: (day.low - min) * scale + "%", width: (day.high - day.low) * scale + "%" }} />
          </div>
          <strong>{Math.round(day.high)}°</strong>
        </div>
      ))}
    </div>
  );
}

export default function Forecast({ visible, extras, place, weather, hourly, daily, air }) {
  const { feels_like, humidity, wind_speed, units } = weather;
  const imperial = units.temperature === "°F";
  const uv = daily?.uv_index;
  const visibility = daily?.visibility_m;
  const pressure = daily?.pressure_hpa;
  const cards = {
    Character: <div className="widget mascot">{extras.Character}</div>,
    "Last year": <div className="widget history-card">{extras["Last year"]}</div>,
    "Hourly": <div className="widget hourly">
        <h2>Next 24 hours</h2>
        {!hourly ? "Loading hours…" : hourly.error || <Hourly hours={hourly} />}
      </div>,
    "10-day": <div className="widget daily">
        <h2>10-day forecast</h2>
        {!daily ? "Loading days…" : daily.error || <Daily days={daily.days} />}
      </div>,
    "Feels like": <div className="widget"><h2>Feels like</h2>{Math.round(feels_like)}°</div>,
    "UV index": <div className="widget">
        <h2>UV index</h2>
        {uv == null ? "—" : <>
          {Math.round(uv)}
          <div className="uv-meter"><i style={{ left: Math.min(100, uv / 11 * 100) + "%" }} /></div>
        </>}
      </div>,
    "Wind": <div className="widget"><h2>Wind</h2>{wind_speed} <small>{units.wind_speed}</small></div>,
    "Humidity": <div className="widget"><h2>Humidity</h2>{humidity}%</div>,
    "Sunrise & sunset": <div className="widget sun">
        <h2>Sunrise &amp; sunset</h2>
        <div>↑ {clock(daily?.sunrise, true)}</div>
        <div>↓ {clock(daily?.sunset, true)}</div>
      </div>,
    "Visibility": <div className="widget">
        <h2>Visibility</h2>
        {visibility == null ? "—" : (visibility / (imperial ? 1609.344 : 1000)).toFixed(1)}
        <small> {imperial ? "mi" : "km"}</small>
      </div>,
    "Pressure": <div className="widget">
        <h2>Pressure</h2>
        {pressure == null ? "—" : imperial ? (pressure / 33.8639).toFixed(2) : Math.round(pressure)}
        <small> {imperial ? "inHg" : "hPa"}</small>
      </div>,
    "Rain": <Rain place={place} />,
    "Air quality": <AirQuality air={air} />,
    "Pollen": <AirQuality air={air} pollenOnly />,
    "What to wear": <div className="widget wear">
        <h2>What to wear</h2>
        {whatToWear(weather, hourly?.error ? null : hourly)}
      </div>,
  };
  return <section className={visible.join() === defaults.slice(2).join() ? "widgets" : "widgets custom"} aria-label="Forecast and details">
    {visible.map(name => <Fragment key={name}>{cards[name]}</Fragment>)}
  </section>;
}
