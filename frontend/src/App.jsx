import { useEffect, useState } from "react";
import AboutFooter from "./components/AboutFooter.jsx";
import SearchBar from "./components/SearchBar.jsx";
import CurrentWeather from "./components/CurrentWeather.jsx";
import { getCurrentWeather, errorMessage } from "./services/weatherApi.js";

export default function App() {
  const [place, setPlace] = useState(null);
  const [units, setUnits] = useState("fahrenheit");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!place) return;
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
  }, [place, units]);

  let content = <h1>Search for a location to see the weather</h1>;
  if (error) content = <p role="alert">{error}</p>;
  else if (weather) content = <CurrentWeather place={place} weather={weather} />;
  else if (place) content = <p>Loading weather for {place.name}…</p>;

  return (
    <>
      <header>
        <strong className="brand">Weatherman</strong>
        <SearchBar onSelect={setPlace} />
        <div className="units" role="group" aria-label="Temperature unit">
          {["fahrenheit", "celsius"].map(unit => (
            <button key={unit} aria-pressed={units === unit} onClick={() => setUnits(unit)}>
              {unit === "fahrenheit" ? "°F" : "°C"}
            </button>
          ))}
        </div>
      </header>
      <main aria-live="polite">{content}</main>
      <AboutFooter />
    </>
  );
}
