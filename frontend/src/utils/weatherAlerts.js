// App thresholds for the destination's local day, not official warnings.
export function weatherAlerts(daily, units) {
  const today = daily?.days?.[0];
  if (!today) return [];
  const celsius = temp => units === "°F" ? (temp - 32) * 5 / 9 : temp;
  const code = today.weather_code;
  const alerts = [];
  if (daily.rain_mm >= 25 || [65, 67, 82].includes(code)) alerts.push("Heavy rain");
  if (daily.snow_cm > 0 || [71, 73, 75, 77, 85, 86].includes(code)) alerts.push("Snow");
  if ([95, 96, 99].includes(code)) alerts.push("Thunderstorms");
  if (celsius(today.high) >= 35) alerts.push("Extreme heat");
  if (celsius(today.low) <= -10) alerts.push("Extreme cold");
  if (daily.gust_kmh >= 60) alerts.push("High wind");
  return alerts;
}
