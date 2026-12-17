import test from "node:test";
import assert from "node:assert/strict";
import { weatherScene, particleCount } from "../src/utils/weatherScene.js";

test("weather and temperature select the character outfit", () => {
  for (const [weather_code, temperature, is_day, expected] of [
    [0, 70, true, "warm"], [61, 42, true, "rain"], [71, 30, true, "snow"],
    [0, 32, true, "freezing"], [0, 35, true, "cold"], [0, 44, true, "cool"],
    [0, 62, true, "mild"], [0, 90, true, "hot"], [0, 70, false, "night"],
  ]) {
    const scene = weatherScene({ weather_code, temperature, is_day, units: { temperature: "°F" } });
    assert.equal(scene.outfit, expected);
  }
});

test("sky follows cloud cover and switches to night after dark", () => {
  for (const [code, sky] of [[0, "clear"], [3, "cloudy"], [95, "rain"], [85, "snow"]]) {
    const weather = { weather_code: code, temperature: 17, units: { temperature: "°C" } };
    assert.equal(weatherScene({ ...weather, is_day: true }).sky, sky);
    assert.equal(weatherScene({ ...weather, is_day: false }).sky, "night");
  }
});

import { weatherIcon } from "../src/utils/weatherIcons.js";

test("partly cloudy stays distinct from overcast at night", () => {
  for (const day of [true, false]) {
    assert.equal(weatherIcon(2, day), "⛅");
    assert.equal(weatherIcon(3, day), "☁️");
  }
});

test("upstream failures don't expose internal details", async t => {
  const { searchLocations } = await import("../src/services/weatherApi.js");
  t.mock.method(globalThis, "fetch", async () => Response.json({ detail: "Internal traceback" }, { status: 500 }));
  await assert.rejects(searchLocations("London"), /Weather service is temporarily unavailable/);
});

test("weather effects persist after dark", () => {
  for (const [weather_code, effect] of [[2, "cloudy"], [48, "fog"], [51, "rain"], [65, "downpour"], [71, "snow"], [95, "storm"]]) {
    for (const is_day of [true, false]) {
      assert.equal(weatherScene({ weather_code, is_day, temperature: 12, units: { temperature: "°C" } }).effect, effect);
    }
  }
});

test("all Open-Meteo condition codes have day and night symbols", () => {
  const codes = [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67,
    71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];
  for (const code of codes) {
    for (const day of [true, false]) {
      const icon = weatherIcon(code, day);
      if (code === 45 || code === 48) {
        assert.equal(icon, "Fog");
        continue;
      }
      assert.match(icon, /^\p{Extended_Pictographic}\uFE0F?$/u);
      assert.notEqual(icon, "❓");
    }
  }
});

test("precipitation density follows intensity for rain, hail and snow", () => {
  assert.equal(particleCount(48), 0);
  for (const group of [[51, 61, 65], [71, 73, 75], [96, 99]]) {
    const counts = group.map(particleCount);
    assert.ok(counts.every((n, i) => n > (counts[i - 1] ?? 0)));
  }
});
