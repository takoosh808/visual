import fc from "fast-check";
import { expect, test } from "vitest";
import { importExperiment, replay, startSession } from "../src/public.js";

const opening = { A: 320, B: 0 };

test("resumed records keep refusal details and follow edits only on their branch", () => {
  const first = { id: 81, from: "A", cents: 120 };
  const back = { id: 3, from: "B", cents: 121 };
  const root = startSession({ opening, attempts: [first, back] });
  const fork = root.experiment(2);
  const resumed = importExperiment(root.shareTimeline()).session;
  const branch = resumed.branch(fork.id);
  const original = [
    { ...first, to: "B", outcome: "completed" },
    { ...back, to: "A", outcome: "declined" },
  ];
  expect(branch.records()).toEqual(original);
  const changed = { ...first, cents: 121 };
  branch.replace(0, changed);
  const saved = importExperiment(resumed.shareTimeline()).session;
  expect(saved.records()).toEqual(original);
  expect(saved.branch(fork.id).records()).toEqual([
    { ...changed, to: "B", outcome: "completed" },
    { ...back, to: "A", outcome: "completed" },
  ]);
});

test("ordered records reconstruct saved inputs and agree with replay", () => {
  fc.assert(
    fc.property(
      fc.array(
        fc.record({
          from: fc.constantFrom("A", "B"),
          cents: fc.integer({ min: 1, max: 400 }),
        }),
        { maxLength: 24 },
      ),
      (rows) => {
        const attempts = rows.map((row, i) => ({
          ...row,
          id: rows.length - i,
        }));
        const input = { opening, attempts };
        const session = importExperiment(startSession(input).share()).session;
        const records = session.records();
        const expected = replay(input);
        expect(
          records.map(({ id, from, cents }) => ({ id, from, cents })),
        ).toEqual(attempts);
        expect(
          records
            .filter((row) => row.outcome === "declined")
            .map((row) => row.id),
        ).toEqual(expected.declined);
        expect(
          records
            .filter((row) => row.outcome === "completed")
            .map(({ id, from, to, cents }) => ({ id, from, to, cents })),
        ).toEqual(expected.completed);
      },
    ),
    { seed: 42, numRuns: 300 },
  );
});
