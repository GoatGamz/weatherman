import { defaults } from "./LayoutEditor.jsx";
import HourChart from "./HourChart.jsx";
import MetricPanel from "./MetricPanel.jsx";
import { Fragment, useState } from "react";
import Rain from "./Rain.jsx";
import AirQuality from "./AirQuality.jsx";
import WeatherIcon from "./WeatherIcon.jsx";
import { whatToWear } from "../utils/whatToWear.js";
import { getHourlyWeather } from "../services/weatherApi.js";
import { formatDate } from "../utils/formatDate.js";
import { CONDITIONS } from "../utils/weatherConditions.js";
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
  const hasRain = hours.some(hour => (hour.rain_chance ?? 0) > 0);
  return (
    <>
    <div className="chart-label">Temperature {Math.round(low)}° – {Math.round(high)}°{hasRain && " · Blue bars show rain chance"}</div>
    <div className="hours" role="region" aria-label="Hourly forecast" tabIndex={0}>
      <div className="hour-strip" style={{ "--hour-count": hours.length, "--hour-width": "52px" }}>
        <HourChart rain hours={hours} values={temps} label="Hourly temperature and rain chance" />
      {hours.map((hour, index) => (
        <div key={hour.time} className="hour">
          <time dateTime={hour.time}>{index ? clock(hour.time) : "Now"}</time>
          <span className="wx-icon"><WeatherIcon code={hour.weather_code} day={hour.is_day} /></span>
          <strong>{Math.round(hour.temperature)}°</strong>
          {chance(hour.rain_chance)}
        </div>
      ))}
      </div>
    </div>
    </>
  );
}

function Daily({ days, onSelect }) {
  const min = Math.min(...days.map(day => day.low));
  const max = Math.max(...days.map(day => day.high));
  const scale = 100 / (max - min || 1);
  return (
    <div className="days">
      {days.map((day, index) => (
        <button key={day.date} type="button" className="forecast-day"
          aria-label={new Date(day.date + "T00:00:00Z").toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }) + " forecast"}
          onClick={event => { event.stopPropagation(); onSelect(day, event.currentTarget); }}>
          <time dateTime={day.date}>{index === 0 ? "Today" :
            new Date(day.date).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}</time>
          <span className="wx-icon"><WeatherIcon code={day.weather_code} day={true} /></span>
          {chance(day.rain_chance)}
          <span>{Math.round(day.low)}°</span>
          <div className="range" aria-hidden="true">
            <i style={{ left: (day.low - min) * scale + "%", width: (day.high - day.low) * scale + "%" }} />
          </div>
          <strong>{Math.round(day.high)}°</strong>
        </button>
      ))}
    </div>
  );
}

export default function Forecast({ visible, extras, place, weather, hourly, daily, air }) {
  const [selected, setSelected] = useState(null);
  const [dayHours, setDayHours] = useState(null);
  const hours = Array.isArray(hourly) ? hourly.slice(-24) : null;
  async function selectDay(day, trigger) {
    setDayHours(null);
    setSelected({ name: "10-day", trigger, day, loading: true });
    try {
      const result = await getHourlyWeather(place, weather.units.temperature === "°F" ? "fahrenheit" : "celsius", undefined, day.date, false);
      setDayHours(result);
      setSelected(current => current?.day?.date === day.date ? { ...current, loading: false } : current);
    } catch {
      setDayHours([]);
      setSelected(current => current?.day?.date === day.date ? { ...current, loading: false, error: true } : current);
    }
  }
  function heading(name, label = name, nextHour) {
    return <h2><button className="metric-trigger" aria-haspopup="dialog"
      onClick={event => setSelected({ name, nextHour, trigger: event.currentTarget })}>{label}</button></h2>;
  }
  function openCard(event) {
    if (event.target.closest("button, a")) return;
    event.target.closest(".widget")?.querySelector(".metric-trigger")?.click();
  }
  const { feels_like, humidity, wind_speed, units } = weather;
  const imperial = units.temperature === "°F";
  const uv = daily?.uv_index;
  const visibility = daily?.visibility_m;
  const pressure = daily?.pressure_hpa;
  const cards = {
    Character: <div className="widget mascot">{extras.Character}</div>,
    "Last year": <div className="widget history-card">{extras["Last year"]}</div>,
    "Hourly": <div className="widget hourly">
        {heading("Hourly", "Next 24 hours")}
        {!hourly ? "Loading hours…" : hourly.error || <Hourly hours={hours} />}
      </div>,
    "10-day": <div className="widget daily">
        {heading("10-day", "10-day forecast")}
        {!daily ? "Loading days…" : daily.error || <Daily days={daily.days} onSelect={selectDay} />}
      </div>,
    "Feels like": <div className="widget">{heading("Feels like")}{Math.round(feels_like)}°</div>,
    "UV index": <div className="widget">
        {heading("UV index")}
        {uv == null ? "—" : <>
          {Math.round(uv)}
          <div className="uv-meter"><i style={{ left: Math.min(100, uv / 11 * 100) + "%" }} /></div>
        </>}
      </div>,
    "Wind": <div className="widget">{heading("Wind")}{wind_speed} <small>{units.wind_speed}</small></div>,
    "Humidity": <div className="widget">{heading("Humidity")}{humidity}%</div>,
    "Sunrise & sunset": <div className="widget sun">
        {heading("Sunrise & sunset")}
        <div>↑ {clock(daily?.sunrise, true)}</div>
        <div>↓ {clock(daily?.sunset, true)}</div>
      </div>,
    "Visibility": <div className="widget">
        {heading("Visibility")}
        {visibility == null ? "—" : (visibility / (imperial ? 1609.344 : 1000)).toFixed(1)}
        <small> {imperial ? "mi" : "km"}</small>
      </div>,
    "Pressure": <div className="widget">
        {heading("Pressure")}
        {pressure == null ? "—" : imperial ? (pressure / 33.8639).toFixed(2) : Math.round(pressure)}
        <small> {imperial ? "inHg" : "hPa"}</small>
      </div>,
    "Rain": <Rain place={place} heading={total => heading("Rain", "Rain next hour", total)} />,
    "Air quality": <AirQuality air={air} heading={heading("Air quality", "US AQI")} />,
    "Pollen": <AirQuality air={air} pollenOnly heading={heading("Pollen", "Pollen · grains/m³")} />,
    "What to wear": <div className="widget wear">
        <h2>What to wear</h2>
        {whatToWear(weather, hours)}
      </div>,
  };
  return <>
  <section onClick={openCard} className={visible.join() === defaults.slice(2).join() ? "widgets" : "widgets custom"} aria-label="Forecast and details">
    {visible.map(name => <Fragment key={name}>{cards[name]}</Fragment>)}
  </section>
  {selected && <MetricPanel name={selected.name} trigger={selected.trigger} nextHour={selected.nextHour}
    day={selected.day} dayHours={dayHours} loading={selected.loading} dayError={selected.error}
    weather={weather} daily={daily} hourly={hourly} air={air}
    close={() => {
      setSelected(null);
      setDayHours(null);
      requestAnimationFrame(() => selected.trigger.focus({ preventScroll: true }));
    }} />}
  </>;
}
