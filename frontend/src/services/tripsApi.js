async function request(path = "", method = "GET", body, signal) {
  const response = await fetch("/api/trips" + path, {
    method, signal,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: JSON.stringify(body),
  });
  if (response.status === 204) return;
  if (response.status >= 500) throw new Error("Could not load or save trips. Please try again.");
  const data = await response.json();
  if (!response.ok) {
    const detail = data.detail;
    if (Array.isArray(detail) && detail.every(issue => issue.msg?.startsWith("Value error, "))) {
      throw new Error(detail.map(issue => issue.msg.replace(/^Value error, /, "")).join(" "));
    }
    throw new Error(typeof detail === "string" ? detail : "Please check the trip location and dates.");
  }
  return data;
}

export function listTrips(signal) {
  return request("", "GET", undefined, signal);
}

export function getTrip(id, signal) {
  return request(`/${id}`, "GET", undefined, signal);
}

export function saveTrip(trip) {
  // PUT accepts only editable fields, even when pinning a list summary.
  const { id, location_name, region, country, latitude, longitude,
    start_date, end_date, time_outside, pinned } = trip;
  return request(id ? `/${id}` : "", id ? "PUT" : "POST", {
    location_name, region, country, latitude, longitude, start_date, end_date, time_outside, pinned,
  });
}

export function deleteTrip(id) {
  return request(`/${id}`, "DELETE");
}
