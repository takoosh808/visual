import fc from "fast-check";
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

test("repairing an observation after a refusal and return preserves the ledger", () => {
  const ledger = {
    opening: scenario.opening,
    attempts: [...scenario.attempts, { id: 3, from: "B", cents: 150 }],
  };
  const original = structuredClone(ledger);
  const expected = { A: 750, B: 250 };
  fc.assert(
    fc.property(
      fc
        .integer({ min: 0, max: ledger.opening.A })
        .filter((a) => a !== expected.A),
      (a) => {
        const observed = { A: a, B: ledger.opening.A - a };
        const mismatch = reconcile(ledger, observed);
        expect(mismatch.matches).toBe(false);
        expect(mismatch.expected).toEqual(expected);
        const repair = {
          A: observed.A - mismatch.difference.A,
          B: observed.B - mismatch.difference.B,
        };
        expect(repair).toEqual(expected);
        expect(reconcile(ledger, repair).matches).toBe(true);
        expect(ledger).toEqual(original);
      },
    ),
    { seed: 14 },
  );
});
