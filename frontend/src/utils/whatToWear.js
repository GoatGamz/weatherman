export function whatToWear(weather, hours) {
  const imperial = weather.units.temperature === "°F";
  const temp = imperial ? (weather.temperature - 32) * 5 / 9 : weather.temperature;
  const wind = imperial ? weather.wind_speed * 1.609344 : weather.wind_speed;
  let tip = "Wear light, breathable clothes.";
  if (temp < 5) tip = "Wear a warm coat and gloves.";
  else if (temp < 15) tip = "Layer a jacket over a sweater.";
  else if (temp < 23) tip = "Bring a light layer.";

  const wet = weather.weather_code >= 51 || hours?.slice(0, 6).some(hour => hour.rain_chance >= 40);
  if (wet && wind >= 25) return tip + " Choose a windproof rain shell.";
  if (wet) return tip + " Pack a waterproof layer.";
  if (wind >= 25) return tip + " Add a windbreaker.";
  return tip;
}
