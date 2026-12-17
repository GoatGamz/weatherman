import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { listTrips } from "../services/tripsApi.js";
import "./MapTool.css";

export default function MapTool({ place, places, openPlace, navigate }) {
  const container = useRef(null);
  const map = useRef(null);
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    listTrips(controller.signal).then(setTrips).catch(() => {
      if (!controller.signal.aborted) setError("Trip markers are unavailable.");
    });
    const view = L.map(container.current);
    map.current = view;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(view);
    if (place) view.setView([place.latitude, place.longitude], 11);
    else view.fitWorld();
    return () => {
      controller.abort();
      view.remove();
    };
  }, [place]);

  useEffect(() => {
    const layer = L.layerGroup().addTo(map.current);
    const groups = new Map();
    function add(item, kind, label, open) {
      const point = [item.latitude, item.longitude];
      const key = point.join(",");
      if (!groups.has(key)) groups.set(key, { point, items: [] });
      groups.get(key).items.push({ kind, label, open });
    }
    for (const saved of places ?? []) {
      add(saved, "place", saved.name, () => openPlace(saved));
    }
    for (const trip of trips) {
      add(trip, "trip", trip.location_name + " · " + trip.start_date, () => navigate("detail", trip));
    }
    if (place && !groups.has([place.latitude, place.longitude].join(","))) {
      add(place, "place", place.name, () => navigate("home"));
    }
    for (const { point, items } of groups.values()) {
      const first = items[0];
      const title = items.map(item => item.label).join(", ");
      const icon = L.divIcon({
        className: "map-pin " + first.kind, iconSize: [32, 32],
        html: items.length > 1 ? String(items.length) : first.kind === "place" ? "📍" : "🧳",
      });
      const marker = L.marker(point, { icon, title }).addTo(layer);
      marker.getElement().setAttribute("aria-label", title);
      if (items.length === 1) {
        marker.on("click", first.open);
      } else {
        // Multiple trips can share coordinates with a saved place.
        const choices = document.createElement("div");
        for (const item of items) {
          const button = document.createElement("button");
          button.textContent = item.label;
          button.onclick = item.open;
          choices.append(button);
        }
        marker.bindPopup(choices);
      }
    }
    return () => layer.remove();
  }, [place, places, trips, openPlace, navigate]);

  return <main>
    <h1>Map tool</h1>
    <p>📍 Places　 🧳 Trips</p>
    {error && <p role="alert">{error}</p>}
    <div className="place-map" ref={container} aria-label="Places and trips" />
  </main>;
}
