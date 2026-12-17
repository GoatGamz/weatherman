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
  let effect = sky;
  if (code >= 95) effect = "storm";
  else if (snow) effect = "snow";
  else if ([55, 65, 67, 82].includes(code)) effect = "downpour";
  else if (rain) effect = "rain";
  else if (code === 45 || code === 48) effect = "fog";
  else if (code >= 2) effect = "cloudy";
  return { outfit, sky, effect };
}

export function particleCount(code) {
  if ([51, 56, 77].includes(code)) return 26;
  if ([53, 61, 66, 71, 80, 85].includes(code)) return 52;
  if ([55, 57, 63, 73, 81, 95, 96].includes(code)) return 98;
  if ([65, 67, 75, 82, 86, 99].includes(code)) return 164;
  return 0;
}
