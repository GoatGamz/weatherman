import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getLocation } from "../services/geolocation.js";
import { listTrips } from "../services/tripsApi.js";
import { getCurrentWeather } from "../services/weatherApi.js";
import "./MapTool.css";

export default function MapTool({ weather, units, place, places, openPlace, navigate }) {
  const compact = Boolean(weather);
  const container = useRef(null);
  const map = useRef(null);
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState("");

  const [showPlaces, setShowPlaces] = useState(true);
  const [showTrips, setShowTrips] = useState(true);
  const [location, setLocation] = useState(null);
  const [finding, setFinding] = useState(false);

  async function locate() {
    setFinding(true);
    setError("");
    try {
      const coords = await getLocation();
      setShowPlaces(true);
      setLocation({ ...coords, name: "My location" });
    } catch (err) {
      setError(err.message);
    } finally {
      setFinding(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    if (!compact) listTrips(controller.signal).then(setTrips).catch(() => {
      if (!controller.signal.aborted) setError("Trip markers are unavailable.");
    });
    const view = L.map(container.current, { scrollWheelZoom: !compact });
    map.current = view;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(view);
    if (compact) view.setView([place.latitude, place.longitude], 9);
    else view.fitWorld();
    return () => {
      controller.abort();
      view.remove();
    };
  }, [place, compact]);

  useEffect(() => {
    const layer = L.layerGroup().addTo(map.current);
    const groups = new Map();
    function add(item, kind, label, open) {
      const point = [item.latitude, item.longitude];
      const key = point.join(",");
      if (!groups.has(key)) groups.set(key, { point, items: [] });
      groups.get(key).items.push({ kind, label, open });
    }
    for (const saved of showPlaces ? places ?? [] : []) {
      if (compact && map.current.distance([place.latitude, place.longitude], [saved.latitude, saved.longitude]) > 50000) continue;
      add(saved, "place", saved.name, () => openPlace(saved));
    }
    if (showPlaces && location) {
      add(location, "place", location.name, () => openPlace(location));
    }
    if (showPlaces && place && !groups.has([place.latitude, place.longitude].join(","))) {
      add(place, "place", place.name, () => navigate("home"));
    }
    for (const trip of showTrips ? trips : []) {
      add(trip, "trip", trip.location_name + " · " + trip.start_date, () => navigate("detail", trip));
    }
    const view = map.current;
    const points = Array.from(groups.values(), group => group.point);
    function fitMarkers() {
      if (!compact && points.length) view.fitBounds(points, { padding: [46, 46], maxZoom: 14, animate: false });
    }
    const controller = new AbortController();

    for (const { point, items } of groups.values()) {
      const first = items[0];
      const title = items.map(item => item.label).join(", ");
      const current = compact && point[0] === place.latitude && point[1] === place.longitude;
      const icon = L.divIcon({
        className: current ? "map-pin current" : "map-pin " + first.kind, iconSize: current ? [62, 32] : [32, 32],
        html: current ? Math.round(weather.temperature) + (units === "fahrenheit" ? "°F" : "°C") : items.length > 1 ? String(items.length) : first.kind === "place" ? "📍" : "🧳",
      });
      const marker = L.marker(point, { icon, title }).addTo(layer);
      marker.getElement().setAttribute("aria-label", title);

      const popup = document.createElement("div");
      const temp = document.createElement("strong");
      popup.append(temp);
      for (const item of items) {
        const name = document.createElement("p");
        name.textContent = item.label;
        const button = document.createElement("button");
        button.textContent = "Open";
        button.onclick = item.open;
        popup.append(name, button);
      }
      marker.bindPopup(popup).on("popupopen", async () => {
        temp.textContent = "Loading weather…";
        try {
          const [latitude, longitude] = point;
          const data = await getCurrentWeather({ latitude, longitude }, units, controller.signal);
          temp.textContent = Math.round(data.temperature) + data.units.temperature;
        } catch {
          temp.textContent = "Temperature unavailable";
        }
      });
    }

    // Keep true geographic positions even when markers overlap at world zoom.
    fitMarkers();
    view.on("resize", fitMarkers);
    return () => {
      controller.abort();
      view.off("resize", fitMarkers);
      layer.remove();
    };
  }, [place, places, trips, openPlace, navigate, units, compact, weather, showPlaces, showTrips, location]);

  useEffect(() => {
    if (location) map.current.setView([location.latitude, location.longitude], 13);
  }, [location]);

  if (compact) return <section className="home-map">
    <div><h2>Map</h2><button onClick={() => navigate("map")}>Open map →</button></div>
    <div className="place-map" ref={container} aria-label="Current place and nearby saved places" />
  </section>;

  return <main>
    <h1>Map tool</h1>
    <div className="map-controls">
      <button aria-pressed={showPlaces} onClick={() => setShowPlaces(!showPlaces)}>📍 Places</button>
      <button aria-pressed={showTrips} onClick={() => setShowTrips(!showTrips)}>🧳 Trips</button>
      <button disabled={finding} onClick={locate}>{finding ? "Finding you…" : "Show my location"}</button>
    </div>
    {!showPlaces && !showTrips && <p>Select Places or Trips to show markers.</p>}
    {error && <p role="alert">{error}</p>}
    <div className="place-map" ref={container} aria-label="Places and trips" />
  </main>;
}
