import "./sky.css";
import Sky from "./components/Sky.jsx";
import { readRoute, routeFor } from "./utils/routes.js";
import Compare from "./components/Compare.jsx";
import LayoutEditor, { readLayout } from "./components/LayoutEditor.jsx";
import { weatherScene } from "./utils/weatherScene.js";
import Calendar from "./components/Calendar.jsx";
import MapTool from "./components/MapTool.jsx";
import SavedPlaces from "./components/SavedPlaces.jsx";
import { placesApi } from "./services/placesApi.js";
import Sidebar from "./components/Sidebar.jsx";
import { useEffect, useRef, useState } from "react";
import { getLocation, hasLocationPermission, locationName } from "./services/geolocation.js";
import Trips from "./components/Trips.jsx";
import AboutFooter from "./components/AboutFooter.jsx";
import SearchBar from "./components/SearchBar.jsx";
import CurrentWeather from "./components/CurrentWeather.jsx";
import { getAirQuality, getCurrentWeather, getDailyWeather, getHourlyWeather, errorMessage } from "./services/weatherApi.js";

export default function App() {
  const [initial] = useState(() => readRoute(location.hash));
  const [page, setPage] = useState(initial.page);
  const [layout, setLayout] = useState(readLayout);
  function updateLayout(next) {
    setLayout(next);
    try { localStorage.setItem("home-layout", JSON.stringify(next)); }
    catch { window.alert("Layout changes will only last this session."); }
  }
  const [menuOpen, setMenuOpen] = useState(false);
  const awayFromHome = page.view !== "home";

  function pushRoute(view, trip, selected) {
    const hash = routeFor(view, trip, selected);
    if (hash !== location.hash) history.pushState({ place: selected }, "", hash);
  }

  function navigate(view, trip) {
    request.current++;
    setFindingLocation(false);
    pushRoute(view, trip, place);
    setPage({ view, trip });
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }

  const [place, setPlace] = useState(initial.place ?? history.state?.place ?? null);
  const [units, setUnits] = useState("fahrenheit");
  const [weather, setWeather] = useState(null);
  const [hourly, setHourly] = useState(null);
  const [daily, setDaily] = useState(null);
  const [air, setAir] = useState(null);
  const [error, setError] = useState("");
  const [findingLocation, setFindingLocation] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const request = useRef(0);
  const isCurrent = Boolean(place?.isCurrentLocation && weather);

  const [places, setPlaces] = useState(null);
  const [placesError, setPlacesError] = useState("");
  const [saving, setSaving] = useState(false);
  const saved = places?.find(p => p.latitude === place?.latitude && p.longitude === place?.longitude);

  async function changePlaces(method, item) {
    setSaving(true);
    setPlacesError("");
    try {
      if (method) await placesApi(method, item);
      setPlaces(await placesApi());
    } catch (err) {
      setPlacesError(errorMessage(err, "Could not update saved places. Please try again."));
      setPlaces(previous => previous ?? []);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => { changePlaces(); }, []);

  function openPlace(item) {
    selectPlace(item);
    setSearchKey(request.current);
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }

  function selectPlace(selected) {
    // Geolocation can't be cancelled, so ignore any older result.
    request.current++;
    setFindingLocation(false);
    setPlace(selected);
    setPage({ view: "home" });
    pushRoute("home", null, selected);
  }

  async function findLocation() {
    const id = ++request.current;
    setFindingLocation(true);
    setPlace(null);
    setWeather(null);
    setError("");
    try {
      const coords = await getLocation();
      const label = await locationName(coords);
      if (id !== request.current) return;
      setSearchKey(id);
      const selected = { ...coords, ...label, isCurrentLocation: true };
      setPlace(selected);
      pushRoute("home", null, selected);
    } catch (err) {
      if (id === request.current) setError(err.message);
    } finally {
      if (id === request.current) setFindingLocation(false);
    }
  }

  useEffect(() => {
    function restore() {
      const route = readRoute(location.hash);
      setSearchKey(++request.current);
      setFindingLocation(false);
      setError("");
      setWeather(null);
      setMenuOpen(false);
      setPlace(history.state?.place ?? route.place);
      setPage(route.page);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    if (location.hash) return;
    const id = request.current;
    hasLocationPermission().then(granted => {
      if (granted && !location.hash && id === request.current) findLocation();
    });
    return () => { request.current++; };
  }, []);

  useEffect(() => {
    if (!place) return;
    const controller = new AbortController();
    const { signal } = controller;
    if (!awayFromHome) setWeather(null);
    setError("");
    // Each panel can finish independently if another request is slow or fails.
    async function load(fetchWeather, update) {
      update(null);
      try {
        const data = await fetchWeather(place, units, signal);
        if (!signal.aborted) update(data);
      } catch (err) {
        if (!signal.aborted) update({ error: errorMessage(err) });
      }
    }
    if (!awayFromHome) {
      load(getHourlyWeather, setHourly);
      load(getDailyWeather, setDaily);
      load(getAirQuality, setAir);
    }
    getCurrentWeather(place, units, signal)
      .then(data => {
        if (!signal.aborted) setWeather(data);
      })
      .catch(err => {
        if (!signal.aborted) setError(errorMessage(err));
      });
    return () => controller.abort();
  }, [place, units, awayFromHome]);

  let content = <h1>Search for a location to see the weather</h1>;
  if (findingLocation) content = <p>Finding you…</p>;
  else if (error) content = <p role="alert">{error}</p>;
  else if (weather) content = <>
    <CurrentWeather layout={layout} units={units} air={air} place={place} weather={weather} hourly={hourly} daily={daily} />
    <MapTool weather={weather} units={units} place={place} places={places} openPlace={openPlace} navigate={navigate} />
  </>;
  else if (place) content = <p>Loading weather for {place.name}…</p>;

  const unitControls = (
    <div className="units" role="group" aria-label="Temperature unit">
      {["fahrenheit", "celsius"].map(unit => (
        <button key={unit} aria-pressed={units === unit} onClick={() => setUnits(unit)}>
          {unit === "fahrenheit" ? "°F" : "°C"}
        </button>
      ))}
    </div>
  );

  const scene = weather && weatherScene(weather);
  return (
    <>
      <Sky effect={scene?.effect} code={weather?.weather_code} />
      <header data-sky={scene?.sky ?? "clear"}>
        <button className="icon" aria-label="Menu" aria-haspopup="dialog"
          aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>☰</button>
        <strong className="brand">🌦️ Weatherman</strong>
        {!awayFromHome && <div className="location-search">
          <button className="locate" aria-label="Use my location" aria-pressed={isCurrent}
            disabled={findingLocation} onClick={findLocation}>
            <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24"
              fill={isCurrent ? "currentColor" : "none"} stroke="currentColor"
              strokeWidth="1.8" strokeLinejoin="round">
              <path d="M21 3 3 11l8 2 2 8Z" />
            </svg>
          </button>
          <SearchBar key={searchKey} onSelect={selectPlace} />
        </div>}
        {unitControls}
        {!awayFromHome && <button className="icon saved-places" disabled={!place || saving}
          aria-label={saved ? "Unsave place" : "Save place"} aria-pressed={Boolean(saved)}
          title={saved ? "Unsave place" : "Save place"}
          onClick={() => changePlaces(saved ? "DELETE" : "POST", saved || place)}>
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill={saved ? "currentColor" : "none"} aria-hidden="true">
            <path d="M7 3h10l-1 9 3 3H5l3-3Z M12 15v7" strokeLinejoin="round" />
          </svg>
        </button>}
      </header>
      {menuOpen && <Sidebar places={places} openPlace={openPlace} view={page.view} navigate={navigate} unitControls={unitControls}
        onClose={() => setMenuOpen(false)} />}
      {placesError && <div role="alert">{placesError} <button onClick={() => changePlaces()}>Retry</button></div>}
      {page.view === "compare" ? <Compare places={places} units={units} />
        : page.view === "layout" ? <LayoutEditor layout={layout} update={updateLayout} navigate={navigate} />
        : page.view === "calendar" ? (place ?
        <Calendar place={place} units={units} today={new Date().toLocaleDateString("en-CA", { timeZone: weather?.timezone })} /> :
        <main><h1>Calendar &amp; history</h1><button onClick={() => navigate("home")}>Choose a location on Home ›</button></main>)
        : page.view === "map" ?
        <MapTool units={units} place={place} places={places} openPlace={openPlace} navigate={navigate} />
        : page.view === "places" ?
        <SavedPlaces places={places} units={units} openPlace={openPlace} change={changePlaces} busy={saving} />
        : awayFromHome
        ? <Trips key={page.view + (page.trip?.id ?? "")} units={units} page={page} navigate={navigate} />
        : <main aria-live="polite">{content}</main>}
      <AboutFooter />
    </>
  );
}
