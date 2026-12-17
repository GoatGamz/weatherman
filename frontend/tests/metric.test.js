import test from "node:test";
import assert from "node:assert/strict";
import { metric } from "../src/utils/metric.js";

const weather = { units: { temperature: "°F", wind_speed: "mph" }, wind_speed: 7 };
const hours = Array.from({ length: 48 }, (_, i) => ({
  time: new Date(Date.UTC(2026, 11, 15, 12 + i)).toISOString(),
  wind_speed_10m: i, wind_gusts_10m: 33, wind_direction_10m: 270,
  visibility: 1609.344, pressure_msl: null,
}));

test("today includes past hours but the chart starts now", () => {
  const panel = metric("Wind", weather, null, null, hours);
  assert.equal(panel.range, "12 mph – 35 mph");
  assert.equal(panel.value, "7 mph");
  assert.equal(panel.values.length, 24);
  assert.equal(panel.values[0], 24);
  assert.equal(panel.wind, "W 270°");
  assert.equal(panel.gusts, "33 mph");
});

test("units convert once and missing readings stay missing", () => {
  assert.equal(metric("Visibility", weather, null, null, hours).value, "1.0 mi");
  assert.equal(metric("Pressure", weather, null, null, hours).range, "Unavailable");
  assert.equal(metric("Air quality", weather, null, null, hours).value, "—");
});
