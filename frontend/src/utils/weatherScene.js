export function weatherScene({ weather_code: code, is_day, temperature, units }) {
  const c = units.temperature === "°F" ? (temperature - 32) * 5 / 9 : temperature;
  const snow = [71, 73, 75, 77, 85, 86].includes(code);
  const rain = !snow && code >= 51;
  let outfit = "sun";
  if (snow) outfit = "snow";
  else if (rain) outfit = "rain";
  else if (c <= 7) outfit = "cold";
  else if (c >= 30) outfit = "hot";
  else if (!is_day) outfit = "night";
  return { outfit, snow, rain };
}
