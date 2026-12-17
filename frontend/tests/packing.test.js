import { packingList } from "../src/utils/packing.js";
import test from "node:test";
import assert from "node:assert/strict";

test("packing uses Celsius, rain, outdoor time and only matching UV dates", () => {
  const days = [{ date: "2026-12-17", temp_max: 22, temp_min: 10, precipitation_mm: 1 }];
  assert.deepEqual(packingList({ days, time_outside: "inside" }, { "2026-12-18": 9 }),
    ["Comfortable shoes", "Umbrella", "Extra layers"]);
  assert.deepEqual(packingList({ days, time_outside: "outside" }, { "2026-12-17": 6 }).slice(-3),
    ["Sunscreen", "Water bottle", "Sun hat"]);
});
