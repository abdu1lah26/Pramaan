import { test, expect } from "vitest";
import { assessScans, type ScanLite } from "./scans";

const at = (city: string | null, session: string): ScanLite => ({ city, session });

test("no scans is not flagged", () => {
  expect(assessScans([], false)).toEqual({ scans: 0, sessions: 0, cities: [], flagged: false });
});

test("three cities is not flagged, four is", () => {
  const three = [at("Varanasi", "a"), at("Mumbai", "b"), at("Delhi", "c")];
  expect(assessScans(three, false).flagged).toBe(false);
  expect(assessScans([...three, at("Chennai", "d")], false).flagged).toBe(true);
});

test("same city in different spelling counts once", () => {
  const r = assessScans([at("Mumbai", "a"), at("mumbai", "b"), at(" MUMBAI ", "c")], false);
  expect(r.cities).toEqual(["Mumbai"]);
});

test("missing cities are ignored for the city rule", () => {
  const r = assessScans([at(null, "a"), at(null, "b"), at(null, "c"), at(null, "d")], false);
  expect(r.cities).toEqual([]);
  expect(r.flagged).toBe(false);
});

test("many devices flag an unclaimed saree but not a claimed one", () => {
  const many = Array.from({ length: 10 }, (_, i) => at("Varanasi", `s${i}`));
  expect(assessScans(many, false).flagged).toBe(true);
  expect(assessScans(many, true).flagged).toBe(false);
});