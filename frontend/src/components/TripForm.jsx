import { useState } from "react";
import SearchBar from "./SearchBar.jsx";

export default function TripForm({ trip, onSave, onCancel, busy, error }) {
  const [place, setPlace] = useState(trip.id ? { ...trip, name: trip.location_name } : null);

  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    onSave({
      ...fields, id: trip.id, pinned: trip.pinned ?? false,
      location_name: place?.name, region: place?.region, country: place?.country,
      latitude: place?.latitude, longitude: place?.longitude,
    });
  }

  return (
    <form className="trip-panel" onSubmit={submit}>
      <h1>{trip.id ? "Edit trip" : "New trip"}</h1>
      <fieldset disabled={busy}>
        <label htmlFor="destination">Destination</label>
        <SearchBar inputId="destination" initialPlace={place} onSelect={setPlace}
          onInput={name => setPlace({ name })} />
        <div className="trip-dates">
          <label>Start date
            <input type="date" name="start_date" defaultValue={trip.start_date} required />
          </label>
          <label>End date
            <input type="date" name="end_date" defaultValue={trip.end_date} required />
          </label>
        </div>
        <label>How much time outside?
          <select name="time_outside" defaultValue={trip.time_outside ?? "mix"}>
            <option value="outside">Mostly outside</option>
            <option value="mix">Inside and out</option>
            <option value="inside">Mostly inside</option>
          </select>
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="trip-actions">
          <button className="primary">{busy ? "Saving…" : "Save trip"}</button>
          <button type="button" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}
