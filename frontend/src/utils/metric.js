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
  const range = today.map(read).filter(Number.isFinite);
  function format(value) {
    if (value == null) return "—";
    if (key === "is_day") return value ? "Daylight" : "Night";
    const decimals = unit === " inHg" || key === "precipitation" ? 2 : divisor !== 1 || key === "pollen" ? 1 : 0;
    return value.toFixed(decimals) + unit;
  }
  const direction = now?.wind_direction_10m;
  const compass = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return {
    hours, values, format, explanation,
    value: format(current == null ? values[0] : Number(current) / divisor),
    range: range.length ? format(Math.min(...range)) + " – " + format(Math.max(...range)) : "Unavailable",
    wind: direction == null ? "—" : compass[Math.round(direction / 45) % 8] + " " + Math.round(direction) + "°",
    gusts: format(now?.wind_gusts_10m),
  };
}
