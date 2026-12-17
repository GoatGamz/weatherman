export function weatherScene({ weather_code: code, is_day, temperature, units }) {
  const c = units.temperature === "°F" ? (temperature - 32) * 5 / 9 : temperature;
  const snow = [71, 73, 75, 77, 85, 86].includes(code);
  const rain = !snow && code >= 51;
  let outfit = "mild";
  if (snow) outfit = "snow";
  else if (rain) outfit = "rain";
  else if (c <= 0) outfit = "freezing";
  else if (c < 5) outfit = "cold";
  else if (c < 15) outfit = "cool";
  else if (c >= 30) outfit = "hot";
  else if (!is_day) outfit = "night";
  else if (c >= 20) outfit = "warm";
  let sky = "clear";
  if (!is_day) sky = "night";
  else if (snow) sky = "snow";
  else if (rain) sky = "rain";
  else if (code >= 2) sky = "cloudy";
  return { outfit, sky };
}
