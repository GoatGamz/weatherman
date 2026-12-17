export function metric(name, weather, daily, air, hourly) {
  const { temperature, feels_like, wind_speed, humidity, units } = weather;
  const imperial = units.temperature === "°F";
  const pollen = Object.values(air?.pollen ?? {});
  const uv = daily?.uv_index;
  const temp = ["temperature", temperature, units.temperature, "Air temperature measured two meters above ground."];
  const metrics = {
    Hourly: temp,
    "10-day": temp,
    "Feels like": ["apparent_temperature", feels_like, units.temperature, "Wind, humidity and sunshine change how warm the air feels."],
    "UV index": ["uv_index", uv, "", uv != null && uv < 3 ? "Low UV exposure right now." : "Higher numbers mean stronger ultraviolet radiation."],
    Wind: ["wind_speed_10m", wind_speed, " " + units.wind_speed, "Direction shows where the wind comes from."],
    Humidity: ["relative_humidity_2m", humidity, "%", "Relative humidity compares moisture in the air with how much it can hold."],
    "Sunrise & sunset": ["is_day", weather.is_day, "", "The raised part of the chart marks daylight hours."],
    Visibility: ["visibility", daily?.visibility_m, imperial ? " mi" : " km", "How far you can see through the air.", imperial ? 1609.344 : 1000],
    Pressure: ["pressure_msl", daily?.pressure_hpa, imperial ? " inHg" : " hPa", "Atmospheric pressure adjusted to sea level.", imperial ? 33.8639 : 1],
    Rain: ["precipitation", undefined, " mm", "Hourly totals include rain, snow and other precipitation."],
    "Air quality": ["us_aqi", air?.us_aqi, " AQI", "A lower US Air Quality Index means cleaner air."],
    Pollen: ["pollen", pollen.length ? pollen.reduce((a, b) => a + b) : null, " grains/m³", "Total concentration of the pollen types reported here."],
  };
  const [key, current, unit, explanation, divisor = 1] = metrics[name];
  const source = ["us_aqi", "pollen"].includes(key) ? air?.hours : hourly;
  const rows = Array.isArray(source) ? source : [];
  const hours = rows.slice(-24);
  const now = hours[0];
  const today = rows.filter(row => row.time.slice(0, 10) === now.time.slice(0, 10));
  const read = row => row[key] == null ? null : Number(row[key]) / divisor;
  const values = hours.map(read);
  const rangeRows = today.map(row => ({ row, value: read(row) })).filter(item => Number.isFinite(item.value));
  const range = rangeRows.map(item => item.value);
  const peak = rangeRows.reduce((best, item) => !best || item.value > best.value ? item : best, null);
  const dew = now?.dew_point_2m;
  const category = value => value <= 50 ? "Good" : value <= 100 ? "Moderate" : value <= 150 ? "Unhealthy for sensitive groups" : value <= 200 ? "Unhealthy" : "Very unhealthy";
  function format(value) {
    if (value == null) return "—";
    if (key === "is_day") return value ? "Daylight" : "Night";
    const decimals = unit === " inHg" || key === "precipitation" ? 2 : divisor !== 1 || key === "pollen" ? 1 : 0;
    return value.toFixed(decimals) + unit;
  }
  const direction = now?.wind_direction_10m;
  const compass = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return {
    hours, values, format, explanation: name === "UV index"
      ? current == null ? "UV is unavailable. Check again later." : current < 3 ? "UV 0–2 is low. No protection is usually needed for short exposure." : current < 6 ? "UV 3–5 is moderate. Seek shade around midday and consider sunscreen." : current < 8 ? "UV 6–7 is high. Use sunscreen, a hat and shade." : current < 11 ? "UV 8–10 is very high. Limit midday sun and protect exposed skin." : "UV 11+ is extreme. Avoid midday sun and use full sun protection."
      : name === "Air quality" && current != null
        ? `AQI ${Math.round(current)} is ${category(current)}. ${current <= 50 ? "Air quality is satisfactory for most people." : "Sensitive people may want to reduce prolonged outdoor exertion."}`
      : name === "Humidity" && dew != null
        ? `Relative humidity describes moisture in the air. Dew point is ${Math.round(dew)}°${units.temperature}. Higher dew points feel more humid, so take breaks and drink water when active.`
      : name === "Sunrise & sunset"
        ? "Sunrise and sunset mark daylight. Golden hour is roughly the hour after sunrise and before sunset, when sunlight is softer."
      : name === "Wind"
        ? `Wind is coming from ${direction == null ? "an unknown direction" : compass[Math.round(direction / 45) % 8]}. Gusts can briefly reach ${format(now?.wind_gusts_10m)}, so secure light items outdoors.`
      : explanation,
    peakTime: peak ? peak.row.time.slice(11, 16) : "—",
    current: format(current == null ? values[0] : Number(current) / divisor),
    high: range.length ? format(Math.max(...range)) : "Unavailable",
    low: range.length ? format(Math.min(...range)) : "Unavailable",
    
    value: format(current == null ? values[0] : Number(current) / divisor),
    range: range.length ? format(Math.min(...range)) + " – " + format(Math.max(...range)) : "Unavailable",
    wind: direction == null ? "—" : compass[Math.round(direction / 45) % 8] + " " + Math.round(direction) + "°",
    gusts: format(now?.wind_gusts_10m),
  };
}
