import test from "node:test";
import assert from "node:assert/strict";
import { weatherAlerts, alertDisplay } from "../src/utils/weatherAlerts.js";

const forecast = (day, extra) => weatherAlerts({ days: [day, { weather_code: 99 }], ...extra }, "°F");

test("only today's qualifying gusts and rain trigger advisories", () => {
  assert.deepEqual(weatherAlerts(null), []);
  assert.deepEqual(forecast({ rain_chance: 69 }, { rain_mm: 50, gust_kmh: 64 }), []);
  assert.deepEqual(forecast({ rain_chance: 90, weather_code: 65 }, { rain_mm: 9 }), []);
  assert.deepEqual(forecast({ rain_chance: 70 }, { rain_mm: 10, gust_kmh: 45 * 1.609344 }), [
    { reason: "Gusts up to 45 mph", severe: false },
    { reason: "70% rain chance · 10 mm expected", severe: false },
  ]);
  assert.equal(forecast({}, { gust_kmh: 40 * 1.609344 }).length, 1);
});

test("distinguishes advisory and severe temperatures, snow and storms", () => {
  assert.deepEqual(forecast({ high: 94, low: 21 }), []);
  assert.equal(forecast({ high: 95, low: 20 }).length, 2);
  assert.equal(weatherAlerts({ days: [{ high: 35 }] }, "°C")[0].reason, "High of 35°C");
  assert.equal(forecast({ weather_code: 71 })[0].severe, false);
  const severe = forecast({ high: 105, low: 0, weather_code: 99 }, { snow_cm: 20, gust_kmh: 100 });
  assert.equal(severe.length, 5);
  assert.ok(severe.every(alert => alert.severe));
});

test("alerts use one surface and dismissal hides it", () => {
  const alerts = forecast({ high: 105 });
  assert.equal(alertDisplay(alerts, true, false), "bubble");
  assert.equal(alertDisplay(alerts, false, false), "banner");
  assert.equal(alertDisplay([], true, false), "tip");
  assert.equal(alertDisplay([], false, false), null);
  for (const shown of [true, false]) assert.equal(alertDisplay(alerts, shown, true), null);
});
