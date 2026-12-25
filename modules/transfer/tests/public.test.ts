import { test, expect } from "vitest";
import fc from "fast-check";
import { replay } from "../src/public.js";

const opening = { A: 2500, B: 0 };
const pay = { id: 1, from: "A", cents: 1000 };

test("a refusal leaves completed records intact and replay can branch", () => {
  const first = replay({ opening, attempts: [pay] });
  expect(first).toEqual({
    balances: { A: 1500, B: 1000 },
    completed: [{ ...pay, to: "B" }],
    declined: [],
  });
  const refused = replay({
    opening,
    attempts: [pay, { ...pay, id: 2, cents: 1501 }],
  });
  expect(refused).toEqual({ ...first, declined: [2] });
  expect(
    replay({ opening, attempts: [pay, { ...pay, id: 2, from: "B" }] }).balances,
  ).toEqual(opening);
  expect(first.balances.A).toBe(1500);
});

test("reject malformed or ambiguous replays", () => {
  for (const cents of [
    0,
    -1,
    0.5,
    Infinity,
    NaN,
    Number.MAX_SAFE_INTEGER + 1,
    "20",
  ])
    expect(() => replay({ opening, attempts: [{ ...pay, cents }] })).toThrow();
  for (const attempts of [
    [pay, pay],
    [{ ...pay, from: "C" }],
    [{ ...pay, to: "A" }],
  ])
    expect(() => replay({ opening, attempts })).toThrow();
  expect(() =>
    replay({ opening: { A: Number.MAX_SAFE_INTEGER, B: 1 }, attempts: [] }),
  ).toThrow();
});

test("each prefix reconciles to independently accumulated signed movements", () => {
  fc.assert(
    fc.property(
      fc.array(
        fc.record({
          from: fc.constantFrom("A", "B"),
          cents: fc.integer({ min: 1, max: 3000 }),
        }),
        { maxLength: 30 },
      ),
      (rows) => {
        const attempts = rows.map((r, i) => ({ ...r, id: i + 1 }));
        let net = 0;
        const declined: number[] = [];
        const completed: number[] = [];
        for (const [i, row] of attempts.entries()) {
          const proposed = net + (row.from === "A" ? row.cents : -row.cents);
          if (proposed < 0 || proposed > opening.A) declined.push(row.id);
          else {
            net = proposed;
            completed.push(row.id);
          }
          const result = replay({
            opening,
            attempts: attempts.slice(0, i + 1),
          });
          expect(result.balances).toEqual({ A: opening.A - net, B: net });
          expect(result.completed.map((r) => r.id)).toEqual(completed);
          expect(result.declined).toEqual(declined);
        }
      },
    ),
    { seed: 42, numRuns: 500 },
  );
});

import { startSession } from "../src/public.js";

test("different correction paths reach the same balance without rewriting the original", () => {
  const session = startSession({ opening, attempts: [pay] });
  const branch = session.experiment(0);
  branch.append({ ...pay, cents: 800 });
  expect(session.inspect().completed).toEqual([{ ...pay, to: "B" }]);
  session.append({ id: 2, from: "B", cents: 200 });
  expect(session.inspect().balances).toEqual(branch.inspect().balances);
  expect(session.inspect().completed.map((t) => t.id)).toEqual([1, 2]);
  expect(branch.inspect().completed).toHaveLength(1);
  expect("experiment" in branch).toBe(true);
});

test("history is isolated from callers and invalid changes", () => {
  const row = { ...pay };
  const session = startSession({ opening, attempts: [row] });
  row.cents = 1;
  session.inspect().completed.pop();
  expect(() => session.append({ ...pay, cents: 5 })).toThrow();
  for (const step of [-1, 0.5, 2])
    expect(() => session.experiment(step)).toThrow();
  expect(session.inspect().completed).toEqual([{ ...pay, to: "B" }]);
});

test("only the experimental copy can edit an earlier attempt and re-evaluate later ones", () => {
  const session = startSession({
    opening,
    attempts: [pay, { ...pay, id: 2, cents: 1600 }],
  });
  expect("replace" in session).toBe(false);
  const branch = session.experiment(2);
  expect(branch.replace(0, { ...pay, cents: 800 }).declined).toEqual([]);
  expect(session.inspect().declined).toEqual([2]);
  expect(() => branch.replace(0, { ...pay, id: 2 })).toThrow();
  expect(branch.inspect().balances.A).toBe(100);
});

test("comparison keeps sibling outcomes and nested fork points independent", () => {
  const root = startSession({ opening, attempts: [pay] });
  const left = root.experiment(1);
  const right = root.experiment(1);
  left.append({ ...pay, id: 2, cents: 1500 });
  right.append({ ...pay, id: 2, cents: 1501 });
  const child = left.experiment(2);
  const before = root.compare();
  expect(
    before.map((row) => [
      row.parentId,
      row.step,
      row.outcome.balances.A,
      row.outcome.declined,
    ]),
  ).toEqual([
    [null, 0, 1500, []],
    [0, 1, 0, []],
    [0, 1, 1500, [2]],
    [1, 2, 0, []],
  ]);
  left.replace(0, { ...pay, cents: 500 });
  const after = root.compare();
  expect(after[1]?.outcome.balances.A).toBe(500);
  expect(after.slice(2)).toEqual(before.slice(2));
  expect(after[3]?.origin).toEqual(before[1]?.outcome);
  expect(child.inspect()).toEqual(before[3]?.outcome);
  expect(before[1]?.outcome.balances.A).toBe(0);
});

test("invalid forks leave no timeline entries and comparisons are detached", () => {
  const root = startSession({ opening, attempts: [pay] });
  expect(() => root.experiment(2)).toThrow();
  root.experiment(0);
  const rows = root.compare();
  rows[1]?.origin.completed.push({ ...pay, from: "A", to: "B" });
  expect(root.compare().map((row) => row.origin.completed)).toEqual([[], []]);
});
