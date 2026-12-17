import Weatherman from "./Weatherman.jsx";
import Packing from "./Packing.jsx";
import { useEffect, useState } from "react";
import { deleteTrip, getTrip, listTrips, saveTrip } from "../services/tripsApi.js";
import { errorMessage } from "../services/weatherApi.js";
import { formatDate } from "../utils/formatDate.js";
import WeatherIcon from "./WeatherIcon.jsx";
import { tripCsv } from "../utils/tripExport.js";
import TripForm from "./TripForm.jsx";
import "./Trips.css";

const sources = {
  recorded: "Recorded",
  forecast: "Forecast · may still change",
  typical: "Typical · based on past years",
};

function Destination({ trip }) {
  return (
    <div>
      <h2>{trip.location_name}</h2>
      <div>{[trip.region, trip.country].filter(Boolean).join(", ")}</div>
      <p>{formatDate(trip.start_date)} – {formatDate(trip.end_date)}</p>
    </div>
  );
}

function TripDetail({ trip, units, temperature, back, edit }) {
  const average = trip.days.reduce((sum, day) => sum + (day.temp_max + day.temp_min) / 2, 0) / trip.days.length;
  const wet = trip.days.filter(day => day.precipitation_mm >= 1);
  const weather = {
    temperature: average, units: { temperature: "°C" }, is_day: true,
    weather_code: wet.length >= trip.days.length / 2 ? (average <= 0 ? 71 : 61) : 0,
  };
  return (
    <>
      <div className="trip-heading">
        <button onClick={back}>← My trips</button>
        <div className="trip-actions">
          <button onClick={edit}>Edit</button>
          <span>Export (°C)</span>
          <a download={`trip-${trip.id}.json`}
            href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(trip, null, 2))}>JSON</a>
          <a download={`trip-${trip.id}.csv`}
            href={"data:text/csv;charset=utf-8," + encodeURIComponent(tripCsv(trip))}>CSV</a>
        </div>
      </div>
      <section className="trip-panel">
        <div className="trip-guide">
          <Destination trip={trip} />
          <Weatherman weather={weather} />
        </div>
        <Packing trip={trip} />
        <h3>Day by day</h3>
        {trip.days.map(day => (
          <div key={day.date} className="trip-day">
            <strong>{formatDate(day.date)}</strong>
            <span className="day-icon"><WeatherIcon code={day.weather_code} day={true} /></span>
            <span>High {temperature(day.temp_max)}</span>
            <span>Low {temperature(day.temp_min)}</span>
            <span>{units === "fahrenheit" ? (day.precipitation_mm / 25.4).toFixed(2) + " in" : day.precipitation_mm + " mm"} rain</span>
            <span className="source">{sources[day.source]}</span>
          </div>
        ))}
      </section>
    </>
  );
}

export default function Trips({ units, page, navigate }) {
  const [trips, setTrips] = useState(null);
  const editing = page.view === "new" || (page.view === "edit" && page.trip.start_date);
  const [detail, setDetail] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (editing || trips !== null) return;
    const controller = new AbortController();
    const load = page.view === "detail" || page.view === "edit"
      ? getTrip(page.trip.id, controller.signal).then(setDetail)
      : listTrips(controller.signal).then(setTrips);
    load.catch(err => {
      if (!controller.signal.aborted) {
        setError(errorMessage(err, "Could not reach the trip service. Please try again."));
        setTrips([]);
      }
    });
    return () => controller.abort();
  }, [trips, page, editing]);

  function temperature(celsius) {
    return units === "fahrenheit"
      ? Math.round(celsius * 9 / 5 + 32) + "°F"
      : Math.round(celsius) + "°C";
  }

  async function run(message, action) {
    setBusy(message);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err, "Could not reach the trip service. Please try again."));
    } finally {
      setBusy("");
    }
  }

  function save(trip) {
    run("Saving…", async () => {
      await saveTrip(trip);
      if (page.view !== "trips") navigate("trips");
      else setTrips(null);
    });
  }

  function remove(trip) {
    if (!window.confirm(`Delete the trip to ${trip.location_name} and its daily weather?`)) return;
    run("Deleting…", async () => {
      await deleteTrip(trip.id);
      setTrips(trips.filter(item => item.id !== trip.id));
    });
  }

  if (editing || (page.view === "edit" && detail)) {
    return (
      <main className="trips">
        <TripForm trip={detail ?? page.trip ?? {}} busy={Boolean(busy)} error={error}
          onSave={save} onCancel={() => navigate("trips")} />
      </main>
    );
  }

  if ((page.view === "detail" || page.view === "edit") && !detail) {
    return <main className="trips">
      <button onClick={() => navigate("trips")}>← My trips</button>
      {error ? <p role="alert">{error}</p> : <p role="status">Loading trip…</p>}
    </main>;
  }

  if (detail) {
    return (
      <main className="trips">
        <TripDetail units={units} trip={detail} temperature={temperature} back={() => navigate("trips")}
          edit={() => navigate("edit", detail)} />
      </main>
    );
  }

  return (
    <main className="trips">
      <div className="trip-heading">
        <h1>My trips</h1>
        <button className="primary" disabled={!!busy || !trips} onClick={() => navigate("new")}>＋ New trip</button>
      </div>
      {error && <div role="alert">{error} <button onClick={() => {
        setError("");
        setTrips(null);
      }}>Reload trips</button></div>}
      {(!trips || busy) && <p role="status">{busy || "Loading trips…"}</p>}
      {trips?.length === 0 && !error && (
        <div className="trip-panel">
          <h2>No trips yet</h2>
          <p>Choose a destination and dates to see the weather for each day.</p>
        </div>
      )}
      <div className="trip-grid">
        {trips?.map(trip => (
          <article key={trip.id} className="trip-panel">
            <div className="trip-top">
              <Destination trip={trip} />
              <div className="trip-average">
                <strong>{temperature(trip.avg_temp_max)}</strong>avg high
                <div>avg low {temperature(trip.avg_temp_min)}</div>
              </div>
            </div>
            <div className="trip-actions">
              {trip.sources.map(source => <span className="source" key={source}>{source}</span>)}
            </div>
            <p>Rainy days · {trip.rainy_days} of {trip.total_days}</p>
            <div className="trip-actions">
              <button disabled={!!busy} onClick={() => navigate("detail", trip)}>View trip</button>
              <button disabled={!!busy} aria-pressed={trip.pinned}
                onClick={() => save({ ...trip, pinned: !trip.pinned })}>
                {trip.pinned ? "Unpin" : "Pin"}
              </button>
              <button disabled={!!busy} onClick={() => navigate("edit", trip)}>Edit</button>
              <button disabled={!!busy} onClick={() => remove(trip)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
