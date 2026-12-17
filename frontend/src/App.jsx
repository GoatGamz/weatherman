import { useEffect, useRef, useState } from "react";
import { getLocation, hasLocationPermission } from "./services/geolocation.js";
import Trips from "./components/Trips.jsx";
import AboutFooter from "./components/AboutFooter.jsx";
import SearchBar from "./components/SearchBar.jsx";
import CurrentWeather from "./components/CurrentWeather.jsx";
import { getCurrentWeather, errorMessage } from "./services/weatherApi.js";

export default function App() {
  const [showTrips, setShowTrips] = useState(false);
  const [place, setPlace] = useState(null);
  const [units, setUnits] = useState("fahrenheit");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [findingLocation, setFindingLocation] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const request = useRef(0);
  const isCurrent = Boolean(place?.isCurrentLocation && weather);

  function selectPlace(selected) {
    // Geolocation can't be cancelled, so ignore any older result.
    request.current++;
    setFindingLocation(false);
    setPlace(selected);
  }

  async function findLocation() {
    const id = ++request.current;
    setFindingLocation(true);
    setPlace(null);
    setWeather(null);
    setError("");
    try {
      const coords = await getLocation();
      if (id !== request.current) return;
      setSearchKey(id);
      setPlace({ ...coords, name: "My location", isCurrentLocation: true });
    } catch (err) {
      if (id === request.current) setError(err.message);
    } finally {
      if (id === request.current) setFindingLocation(false);
    }
  }

  useEffect(() => {
    const id = request.current;
    hasLocationPermission().then(granted => {
      if (granted && id === request.current) findLocation();
    });
    return () => { request.current++; };
  }, []);

  useEffect(() => {
    if (!place || showTrips) return;
    const controller = new AbortController();
    const { signal } = controller;
    setWeather(null);
    setError("");
    getCurrentWeather(place, units, signal)
      .then(data => {
        if (!signal.aborted) setWeather(data);
      })
      .catch(err => {
        if (!signal.aborted) setError(errorMessage(err));
      });
    return () => controller.abort();
  }, [place, units, showTrips]);

  let content = <h1>Search for a location to see the weather</h1>;
  if (findingLocation) content = <p>Finding you…</p>;
  else if (error) content = <p role="alert">{error}</p>;
  else if (weather) content = <CurrentWeather place={place} weather={weather} />;
  else if (place) content = <p>Loading weather for {place.name}…</p>;

  return (
    <>
      <header>
        <strong className="brand">Weatherman</strong>
        {!showTrips && <div className="location-search">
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
        <div className="units" role="group" aria-label="Temperature unit">
          {["fahrenheit", "celsius"].map(unit => (
            <button key={unit} aria-pressed={units === unit} onClick={() => setUnits(unit)}>
              {unit === "fahrenheit" ? "°F" : "°C"}
            </button>
          ))}
        </div>
        <nav aria-label="Main">
          <button aria-current={!showTrips ? "page" : undefined} onClick={() => setShowTrips(false)}>Weather</button>
          <button aria-current={showTrips ? "page" : undefined} onClick={() => setShowTrips(true)}>My trips</button>
        </nav>
      </header>
      {showTrips ? <Trips units={units} /> : <main aria-live="polite">{content}</main>}
      <AboutFooter />
    </>
  );
}
