export function packingList({ days, time_outside }, uv = {}) {
  const items = ["Comfortable shoes"];
  const high = Math.max(...days.map(day => day.temp_max));
  const low = Math.min(...days.map(day => day.temp_min));
  if (days.some(day => day.precipitation_mm >= 1)) items.push("Umbrella");
  if (high - low >= 12) items.push("Extra layers");
  if (low <= 5) items.push("Warm coat");
  if (days.some(day => uv[day.date] >= 6)) items.push("Sunscreen");
  if (time_outside !== "inside") items.push("Water bottle");
  if (time_outside === "outside") items.push(high >= 20 ? "Sun hat" : "Windbreaker");
  return items;
}
