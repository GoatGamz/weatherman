import assert from "node:assert/strict";
import test from "node:test";
import { tripCsv } from "../src/utils/tripExport.js";

test("CSV keeps one row per day and safely quotes destination text", () => {
  const csv = tripCsv({
    location_name: '=City, "North"',
    days: [
      { date: "2026-01-10", temp_min: -4 },
      { date: "2026-01-11", temp_min: 2 },
    ],
  });
  assert.deepEqual(csv.split("\r\n"), [
    "location_name,date,temp_min",
    `"'=City, ""North""","2026-01-10","-4"`,
    `"'=City, ""North""","2026-01-11","2"`,
  ]);
});
