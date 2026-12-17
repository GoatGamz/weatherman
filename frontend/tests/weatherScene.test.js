import test from "node:test";
import assert from "node:assert/strict";
import { weatherScene } from "../src/utils/weatherScene.js";

test("weather and temperature select the character outfit", () => {
  for (const [weather_code, temperature, is_day, expected] of [
    [0, 70, true, "sun"], [61, 42, true, "rain"], [71, 30, true, "snow"],
    [0, 32, true, "cold"], [0, 90, true, "hot"], [0, 70, false, "night"],
  ]) {
    const scene = weatherScene({ weather_code, temperature, is_day, units: { temperature: "°F" } });
    assert.equal(scene.outfit, expected);
  }
});
