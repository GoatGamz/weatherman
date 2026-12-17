import { useEffect, useState } from "react";
import { getDailyWeather } from "../services/weatherApi.js";
import { packingList } from "../utils/packing.js";

export default function Packing({ trip }) {
  const key = `packing:${trip.id}:${trip.created_at}`;
  const [checked, setChecked] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? {}; }
    catch { return {}; }
  });
  const [uv, setUv] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    getDailyWeather(trip, "celsius", controller.signal)
      .then(data => setUv(data.uv_by_date ?? {})).catch(() => setUv({}));
    return () => controller.abort();
  }, [trip]);

  function toggle(item) {
    const next = { ...checked, [item]: !checked[item] };
    setChecked(next);
    try { localStorage.setItem(key, JSON.stringify(next)); }
    catch { window.alert("Could not save checks in this browser."); }
  }
  return <section>
    <h3>Packing list</h3>
    {packingList(trip, uv).map(item => <label key={item} className="packing-item">
      <input type="checkbox" checked={!!checked[item]} onChange={() => toggle(item)} /> {item}
    </label>)}
    {trip.days.some(day => uv[day.date] == null) && <small className="uv-note">UV forecasts aren’t available for every trip date.</small>}
  </section>;
}
