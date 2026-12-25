import { expect, test } from "vitest";
import { reconcile } from "../src/public.js";

const scenario = {
  opening: { A: 1000, B: 0 },
  attempts: [
    { id: 1, from: "A", cents: 400 },
    { id: 2, from: "B", cents: 401 },
  ],
};

test("observations match the completed transfer and exclude the declined one", () => {
  expect(reconcile(scenario, { A: 600, B: 400 })).toEqual({
    expected: { A: 600, B: 400 },
    observed: { A: 600, B: 400 },
    difference: { A: 0, B: 0 },
    matches: true,
  });
});

test("equal totals still expose a one-cent shortfall and excess", () => {
  expect(reconcile(scenario, { A: 599, B: 401 })).toEqual({
    expected: { A: 600, B: 400 },
    observed: { A: 599, B: 401 },
    difference: { A: -1, B: 1 },
    matches: false,
  });
});

test("a discrepancy in one account is enough to fail reconciliation", () => {
  expect(reconcile(scenario, { A: 600, B: 401 }).matches).toBe(false);
  expect(reconcile(scenario, { A: 599, B: 400 }).matches).toBe(false);
});

test("rejects malformed observations and invalid replay input", () => {
  for (const observed of [
    { A: 600 },
    { A: 600, B: 400, C: 0 },
    { A: -1, B: 400 },
    { A: 600, B: 0.5 },
    { A: "600", B: 400 },
    { A: Number.MAX_SAFE_INTEGER, B: 1 },
  ])
    expect(() => reconcile(scenario, observed)).toThrow();
  expect(() => reconcile({}, scenario.opening)).toThrow();
});
