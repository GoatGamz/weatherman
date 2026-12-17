import test from "node:test";
import assert from "node:assert/strict";
import { readRoute, routeFor } from "../src/utils/routes.js";

test("links preserve signed coordinates, names, pages and trip ids", () => {
  const place = { name: "A & B #1", latitude: 0, longitude: -74, region: null, country: "US" };
  for (const view of ["home", "calendar", "map", "places", "compare"]) {
    assert.deepEqual(readRoute(routeFor(view, null, place)), { place, page: { view } });
  }
  assert.equal(readRoute("#/trip/3").page.trip.id, 3);
  assert.equal(readRoute("#/trip/3/edit").page.view, "edit");
  assert.equal(readRoute("#/place?lat=91&lon=0").place, null);
});
