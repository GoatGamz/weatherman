import { useEffect, useState } from "react";
import { searchLocations, errorMessage } from "../services/weatherApi.js";

function label(place) {
  return [place.name, place.region, place.country].filter(Boolean).join(", ");
}

export default function SearchBar({ onSelect, initialPlace, onInput, inputId }) {
  const [query, setQuery] = useState(initialPlace ? label(initialPlace) : "");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [active, setActive] = useState(-1);
  const [message, setMessage] = useState("");
  const expanded = searching && results.length > 0;

  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      setMessage("Searching…");
      try {
        const places = await searchLocations(query.trim(), signal);
        if (signal.aborted) return;
        setResults(places.slice(0, 5));
        setMessage(places.length ? "" : "No location found. Try another search.");
      } catch (err) {
        if (!signal.aborted) setMessage(errorMessage(err));
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searching]);

  function reset(value, search = false) {
    setQuery(value);
    setSearching(search && Boolean(value.trim()));
    setActive(-1);
    setResults([]);
    setMessage("");
  }

  function choose(place) {
    reset(label(place));
    onSelect(place);
  }

  function handleKey(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      reset(query);
    } else if (expanded && event.key === "Enter" && active >= 0) {
      event.preventDefault();
      choose(results[active]);
    } else if (expanded && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const last = results.length - 1;
      const next = event.key === "ArrowDown"
        ? (active + 1) % results.length
        : active <= 0 ? last : active - 1;
      setActive(next);
      document.getElementById(`place-${next}`).scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <div className="search">
      <input id={inputId} role="combobox" aria-label={inputId ? undefined : "Search for a location"} aria-autocomplete="list"
        aria-controls="places" aria-expanded={expanded}
        aria-activedescendant={active >= 0 ? `place-${active}` : undefined}
        autoComplete="off" placeholder="Search for a location" value={query}
        onChange={event => {
          reset(event.target.value, true);
          onInput?.(event.target.value);
        }}
        onBlur={() => reset(query)} onKeyDown={handleKey} />
      <ul id="places" role="listbox" aria-label="Locations" hidden={!expanded}>
        {results.map((place, index) => (
          <li key={index} id={`place-${index}`} role="option" aria-selected={active === index}
            onMouseDown={event => event.preventDefault()} onClick={() => choose(place)}>
            {label(place)}
          </li>
        ))}
      </ul>
      <div role="status">{message}</div>
    </div>
  );
}
