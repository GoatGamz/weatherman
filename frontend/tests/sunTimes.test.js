import test from "node:test";
import assert from "node:assert/strict";
import { sunTimes } from "../src/utils/sunTimes.js";

test("sun details use destination time and tomorrow's sunrise across daylight saving", () => {
  const days = [
    { date: "2026-03-07", sunrise: "2026-03-07T06:20:00", sunset: "2026-03-07T17:55:00" },
    { date: "2026-03-08", sunrise: "2026-03-08T07:18:00" },
  ];
  const at = time => sunTimes(days, "America/New_York", Date.parse(time));
  assert.deepEqual(at("2026-03-07T11:00Z"), {
    rise: "6:20 AM", set: "5:55 PM", length: "11h 35m",
    morning: "6:20 AM – 7:20 AM", evening: "4:55 PM – 5:55 PM", next: "Sunrise in 0h 20m",
  });
  assert.equal(at("2026-03-07T12:00Z").next, "Sunset in 10h 55m");
  assert.equal(at("2026-03-08T01:00Z").next, "Sunrise in 10h 18m");
  assert.equal(at("2026-03-08T12:00Z"), null);
});
