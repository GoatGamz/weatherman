import test from "node:test";
import assert from "node:assert/strict";
import { whatToWear } from "../src/utils/whatToWear.js";

test("clothing advice uses equivalent units, wind and near-term rain", () => {
  const metric = { temperature: 10, wind_speed: 32, units: { temperature: "°C" } };
  const imperial = { temperature: 50, wind_speed: 20, units: { temperature: "°F" } };
  const rain = [{ rain_chance: 60 }];
  assert.equal(whatToWear(metric, rain), whatToWear(imperial, rain));
  assert.match(whatToWear(metric, rain), /rain shell/);
  assert.match(whatToWear(metric, []), /windbreaker/);
  assert.match(whatToWear({ ...metric, temperature: -2, wind_speed: 0 }), /warm coat/);
  assert.match(whatToWear({ ...metric, temperature: 30, wind_speed: 0 }, rain), /waterproof/);
});
