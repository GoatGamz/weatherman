// App-defined thresholds for today's forecast, not official warnings.
export function weatherAlerts(daily, units) {
  const day = daily?.days?.[0];
  if (!day) return [];
  const imperial = units === "°F";
  const fahrenheit = value => imperial ? value : value * 9 / 5 + 32;
  const alerts = [];
  function add(reason, severe = false) {
    alerts.push({ reason, severe });
  }
  const gust = daily.gust_kmh / 1.609344;
  if (gust >= 40) {
    const speed = imperial ? Math.round(gust) + " mph" : Math.round(daily.gust_kmh) + " km/h";
    add("Gusts up to " + speed, gust >= 58);
  }
  if (day.rain_chance >= 70 && daily.rain_mm >= 10) {
    add(`${day.rain_chance}% rain chance · ${daily.rain_mm} mm expected`, daily.rain_mm >= 50);
  }
  if (daily.snow_cm > 0 || [71, 73, 75, 77, 85, 86].includes(day.weather_code)) {
    add(daily.snow_cm > 0 ? `${daily.snow_cm} cm of snow expected` : "Snow expected", daily.snow_cm >= 15);
  }
  if ([95, 96, 99].includes(day.weather_code)) {
    add(day.weather_code === 95 ? "Thunderstorms expected" : "Thunderstorms with hail expected", day.weather_code !== 95);
  }
  if (fahrenheit(day.high) >= 95) add(`High of ${day.high}${units}`, fahrenheit(day.high) >= 105);
  if (fahrenheit(day.low) <= 20) add(`Low of ${day.low}${units}`, fahrenheit(day.low) <= 0);
  return alerts;
}

export function alertDisplay(alerts, characterVisible, dismissed) {
  if (dismissed) return null;
  if (!alerts.length) return characterVisible ? "tip" : null;
  return characterVisible ? "bubble" : "banner";
}
