import test from "node:test";
import assert from "node:assert/strict";
import { weatherScene } from "../src/utils/weatherScene.js";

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
