import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { listTrips } from "../services/tripsApi.js";
import { getCurrentWeather } from "../services/weatherApi.js";
import "./MapTool.css";

export default function MapTool({ weather, units, place, places, openPlace, navigate }) {
  const compact = Boolean(weather);
  const container = useRef(null);
  const map = useRef(null);
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState("");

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
    for (const saved of places ?? []) {
      if (compact && map.current.distance([place.latitude, place.longitude], [saved.latitude, saved.longitude]) > 50000) continue;
      add(saved, "place", saved.name, () => openPlace(saved));
    }
    for (const trip of trips) {
      add(trip, "trip", trip.location_name + " · " + trip.start_date, () => navigate("detail", trip));
    }
    if (place && !groups.has([place.latitude, place.longitude].join(","))) {
      add(place, "place", place.name, () => navigate("home"));
    }
    const view = map.current;
    const points = Array.from(groups.values(), group => group.point);
    function fitMarkers() {
      if (!compact && points.length) view.fitBounds(points, { padding: [46, 46], maxZoom: 14, animate: false });
      separate();
    }
    const controller = new AbortController();
    const markers = [];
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
      markers.push({ marker, point });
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

    // Fan out nearby pins in screen pixels and restore their positions as the user zooms in.
    function separate() {
      const used = [];
      for (const { marker, point } of markers) {
        const origin = view.latLngToLayerPoint(point);
        let pixel = origin;
        let step = 0;
        while (used.some(other => other.distanceTo(pixel) < 34)) {
          step++;
          const radius = 36 * Math.ceil(step / 6);
          pixel = origin.add([radius * Math.cos(step * Math.PI / 3), radius * Math.sin(step * Math.PI / 3)]);
        }
        used.push(pixel);
        marker.setLatLng(view.layerPointToLatLng(pixel));
      }
    }
    fitMarkers();
    view.on("resize", fitMarkers);
    view.on("zoomend", separate);
    return () => {
      controller.abort();
      view.off("resize", fitMarkers);
      view.off("zoomend", separate);
      layer.remove();
    };
  }, [place, places, trips, openPlace, navigate, units, compact, weather]);

  if (compact) return <section className="home-map">
    <div><h2>Map</h2><button onClick={() => navigate("map")}>Open map →</button></div>
    <div className="place-map" ref={container} aria-label="Current place and nearby saved places" />
  </section>;

  return <main>
    <h1>Map tool</h1>
    <p>📍 Places　 🧳 Trips</p>
    {error && <p role="alert">{error}</p>}
    <div className="place-map" ref={container} aria-label="Places and trips" />
  </main>;
}
