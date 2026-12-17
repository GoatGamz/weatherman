async function request(path, params, signal) {
  const response = await fetch(`/api/${path}?${new URLSearchParams(params)}`, { signal });
  if (response.status >= 500) throw new Error("Weather service is temporarily unavailable.");
  const data = await response.json();
  if (!response.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : "Please check your location.");
  }
  return data;
}

export function searchLocations(q, signal) {
  return request("locations/search", { q }, signal);
}

export function getCurrentWeather({ latitude, longitude }, units, signal) {
  return request("weather/current", { lat: latitude, lon: longitude, units }, signal);
}

export function errorMessage(error, fallback = "Weather service is temporarily unavailable. Please try again.") {
  return error instanceof TypeError || error instanceof SyntaxError
    ? fallback
    : error.message;
}

export function getHourlyWeather({ latitude, longitude }, units, signal, date, includePast = true) {
  return request("weather/hourly", {
    lat: latitude, lon: longitude, units, include_past: includePast, ...(date ? { date } : {}),
  }, signal);
}

export function getDailyWeather({ latitude, longitude }, units, signal) {
  return request("weather/daily", { lat: latitude, lon: longitude, units }, signal);
}

export function getAirQuality({ latitude, longitude }, units, signal) {
  return request("weather/air", { lat: latitude, lon: longitude }, signal);
}

export function getHistory({ latitude, longitude }, units, start, end, signal) {
  return request("weather/history", { lat: latitude, lon: longitude, units, start, end }, signal);
}

export function getRain({ latitude, longitude }, signal) {
  return request("weather/rain", { lat: latitude, lon: longitude }, signal);
}
