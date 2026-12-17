import test from "node:test";
import assert from "node:assert/strict";
import { weatherAlerts } from "../src/utils/weatherAlerts.js";

test("alerts apply to today only and handle missing forecasts", () => {
  assert.deepEqual(weatherAlerts(null), []);
  assert.deepEqual(weatherAlerts({ days: [{ high: 34, low: -9 }, { weather_code: 95 }],
    gust_kmh: 59, rain_mm: 24 }), []);
  assert.deepEqual(weatherAlerts({ days: [{ weather_code: 99 }], rain_mm: 25,
    snow_cm: 1, gust_kmh: 60 }), ["Heavy rain", "Snow", "Thunderstorms", "High wind"]);
});

test("temperature thresholds agree in both units", () => {
  for (const [high, low, units] of [[35, -10, "°C"], [95, 14, "°F"]]) {
    assert.deepEqual(weatherAlerts({ days: [{ high, low }] }, units), ["Extreme heat", "Extreme cold"]);
  }
});
