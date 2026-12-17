import { useEffect, useState } from "react";
import { getCurrentWeather, getDailyWeather, errorMessage } from "../services/weatherApi.js";
import WeatherIcon from "./WeatherIcon.jsx";

function Column({ place, units }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getCurrentWeather(place, units, controller.signal),
      getDailyWeather(place, units, controller.signal)])
      .then(([now, daily]) => setData({ now, days: daily.days.slice(0, 7) }))
      .catch(err => { if (!controller.signal.aborted) setData({ error: errorMessage(err) }); });
    return () => controller.abort();
  }, [place, units]);
  const now = data?.now;
  return <section>
    <b>{place.name}<br />{place.region}</b>
    {!data ? "Loading…" : data.error || <>
      <div>Now<br /><WeatherIcon code={now.weather_code} day={now.is_day} labeled /> {Math.round(now.temperature)}{now.units.temperature}<br />{now.condition}</div>
      {data.days.map(day => <div key={day.date}>
        {new Date(day.date).toLocaleDateString("en-US", { weekday: "short", day: "numeric", timeZone: "UTC" })}
        <br /><WeatherIcon code={day.weather_code} day={true} /> {day.rain_chance == null ? "—" : day.rain_chance + "%"}
        <br /><strong>{Math.round(day.high)}°</strong> / {Math.round(day.low)}°
      </div>)}
    </>}
  </section>;
}

export default function Compare({ places, units }) {
  const [ids, setIds] = useState([]);
  if (!places) return <main>Loading…</main>;
  return <main>
    <h1>Compare places</h1>
    <p>{places.length < 2 ? "Save at least two places on Home first." : "Choose two or three places."}</p>
    {places.map(place => {
      const chosen = ids.includes(place.id);
      return <label className="packing-item" key={place.id}>
        <input type="checkbox" checked={chosen} disabled={!chosen && ids.length === 3}
          onChange={() => setIds(chosen ? ids.filter(id => id !== place.id) : [...ids, place.id])} />
        {[place.name, place.region || place.country].filter(Boolean).join(", ")}
      </label>;
    })}
    {ids.length >= 2 && <div className="compare">
      {places.filter(place => ids.includes(place.id)).map(place =>
        <Column key={place.id + units} place={place} units={units} />)}
    </div>}
  </main>;
}
