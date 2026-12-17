export function readRoute(hash) {
  const [path, query] = hash.slice(2).split("?");
  const params = new URLSearchParams(query);
  const latitude = Number(params.get("lat"));
  const longitude = Number(params.get("lon"));
  let place = null;
  if (params.get("lat") && params.get("lon") && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) {
    place = { latitude, longitude, name: params.get("name") || `${latitude}, ${longitude}`,
      region: params.get("region"), country: params.get("country") };
  }
  const match = /^trip\/(\d+)(\/edit)?$/.exec(path);
  if (match) return { place, page: { view: match[2] ? "edit" : "detail", trip: { id: Number(match[1]) } } };
  const view = ["map", "calendar", "trips", "new", "layout", "places", "compare"].includes(path) ? path : "home";
  return { place, page: { view } };
}

export function routeFor(view, trip, place) {
  if (view === "detail" || view === "edit") return "#/trip/" + trip.id + (view === "edit" ? "/edit" : "");
  const path = "#/" + (view === "home" ? "place" : view);
  if (!place) return path;
  const params = new URLSearchParams({ lat: place.latitude, lon: place.longitude, name: place.name });
  if (place.region) params.set("region", place.region);
  if (place.country) params.set("country", place.country);
  return path + "?" + params;
}
