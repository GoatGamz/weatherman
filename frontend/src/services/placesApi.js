export async function placesApi(method = "GET", place) {
  const path = place?.id && method !== "POST" ? "/" + place.id : "";
  const response = await fetch("/api/places" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: method === "DELETE" ? undefined : JSON.stringify(place),
  });
  if (response.status === 204) return;
  if (response.status >= 500) throw new Error("Could not update saved places. Please try again.");
  const data = await response.json();
  if (!response.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : "Could not update saved places.");
  }
  return data;
}
