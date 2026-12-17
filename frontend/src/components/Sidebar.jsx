import { useEffect, useRef, useState } from "react";
import { listTrips } from "../services/tripsApi.js";
import { errorMessage } from "../services/weatherApi.js";
import { formatDate } from "../utils/formatDate.js";
import "./Sidebar.css";

const upcoming = [
  "Edit home page",
  "Rain next hour", "Packing guide",
  "Add to calendar", "Weatherman tips", "Trip map", "Home report",
  "Themes & accessibility settings", "Help & shortcuts",
];

function TripGroup({ title, trips, navigate }) {
  return (
    <section>
      <h2>{title}</h2>
      {!trips.length && <p>{title === "Recent" ? "No recent trips yet" : "No pinned trips yet"}</p>}
      {trips.map(trip => (
        <button key={trip.id} className="mini-trip" onClick={() => navigate("detail", trip)}>
          <span aria-hidden="true">{trip.pinned ? "✈️" : "🕘"}</span> {trip.location_name}
          <small>{formatDate(trip.start_date)} – {formatDate(trip.end_date)}</small>
        </button>
      ))}
    </section>
  );
}

export default function Sidebar({ places, openPlace, view, navigate, unitControls, onClose }) {
  const dialog = useRef(null);
  const [trips, setTrips] = useState(null);
  const [error, setError] = useState("");
  const [settings, setSettings] = useState(false);

  useEffect(() => {
    const panel = dialog.current;
    panel.showModal();
    const controller = new AbortController();
    listTrips(controller.signal).then(setTrips).catch(err => {
      if (!controller.signal.aborted) setError(errorMessage(err));
    });
    return () => {
      controller.abort();
      panel.close();
    };
  }, []);

  const pinned = trips?.filter(trip => trip.pinned);
  const recent = trips?.filter(trip => !trip.pinned)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id)
    .slice(0, 3);

  return (
    <dialog ref={dialog} className="sidebar" aria-label="Main menu"
      onCancel={onClose} onClick={event => {
        if (event.clientX > event.currentTarget.getBoundingClientRect().right) onClose();
      }}>
      <div className="sidebar-top">
        <button className="icon" aria-label="Close menu" onClick={onClose}>☰</button>
        <strong className="brand">🌦️ Weatherman</strong>
        <button className="icon" aria-label="Settings" aria-expanded={settings}
          onClick={() => setSettings(!settings)}>⚙️</button>
      </div>
      {settings && <div className="settings">Temperature {unitControls}</div>}
      <nav aria-label="Main">
        <button aria-current={view === "home" ? "page" : undefined}
          onClick={() => navigate("home")}>🏠 Home</button>
        <button onClick={() => navigate("new")}>＋ New trip</button>
        <button onClick={() => navigate("layout")}>✏️ Edit home page</button>
        <button onClick={() => navigate("calendar")}>📅 Calendar &amp; history</button>
        <button onClick={() => navigate("map")}>🗺️ Map tool</button>
      </nav>
      <div className="sidebar-body">
        {error && <p role="alert">{error}</p>}
        {!trips && !error && <p role="status">Loading trips…</p>}
        {trips && <>
          <TripGroup title="Pinned trips" trips={pinned} navigate={navigate} />
          <TripGroup title="Recent" trips={recent} navigate={navigate} />
        </>}
        <button className="all-trips" onClick={() => navigate("trips")}>My trips ›</button>
        <section>
          <h2>Saved places</h2>
          {places?.length === 0 && <p>No saved places yet</p>}
          {places?.map(place => <button key={place.id} className="mini-trip"
            onClick={() => openPlace(place)}><span aria-hidden="true">📍 </span>{place.name}<small>{[place.region, place.country].filter(Boolean).join(", ")}</small></button>)}
          <button className="all-trips" onClick={() => navigate("places")}>See all saved places ›</button>
          <button className="all-trips" onClick={() => navigate("compare")}>Compare places</button>
        </section>
        <h2>Coming soon</h2>
        {upcoming.map(name => <button key={name} disabled>{name}</button>)}
      </div>
    </dialog>
  );
}
