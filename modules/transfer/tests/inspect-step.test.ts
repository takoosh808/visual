import fc from "fast-check";
import { expect, test } from "vitest";
import { importExperiment, startSession } from "../src/public.js";

const opening = { A: 2500, B: 0 };
const lunch = { id: 8, from: "A", cents: 1000 };
const refund = { id: 2, from: "B", cents: 1001 };
const attempts = [lunch, refund];

test("inspect a resumed timeline in either direction without creating forks", () => {
  const session = startSession({ opening, attempts });
  const fork = session.experiment(2);
  fork.replace(0, { ...lunch, cents: 1001 });
  const archive = session.shareTimeline();
  const root = importExperiment(archive).session;
  const edited = root.branch(fork.id);

  expect(root.inspectStep(2)).toEqual(root.inspect());
  expect(root.inspectStep(2).declined).toEqual([2]);
  expect(root.inspectStep(1)).toEqual({
    balances: { A: 1500, B: 1000 },
    completed: [{ ...lunch, to: "B" }],
    declined: [],
  });
  expect(root.inspectStep(0)).toEqual({
    balances: opening,
    completed: [],
    declined: [],
  });
  expect(edited.inspectStep(1).balances).toEqual({ A: 1499, B: 1001 });
  expect(edited.inspectStep(2).balances).toEqual(opening);
  expect(root.shareTimeline()).toEqual(archive);
});

test("step bounds follow the current branch and count attempts, including refusals", () => {
  const session = startSession({ opening, attempts });
  const branch = session.experiment(0);
  for (const step of [-1, 0.5, "0", undefined, 1]) {
    expect(() => branch.inspectStep(step)).toThrow();
  }
  branch.append(refund);
  expect(branch.inspectStep(1).declined).toEqual([refund.id]);
  expect(() => branch.inspectStep(2)).toThrow();
});

test("reopened ledger steps distinguish refused payments from funded retries", () => {
  fc.assert(
    fc.property(
      fc.array(fc.integer({ min: 1, max: opening.A }), {
        minLength: 1,
        maxLength: 8,
      }),
      (amounts) => {
        const payments = amounts.flatMap((cents, i) => [
          { id: 3 * i + 1, from: "B", cents },
          { id: 3 * i + 2, from: "A", cents },
          { id: 3 * i + 3, from: "B", cents },
        ]);
        const root = startSession({ opening, attempts: payments });
        const { session } = importExperiment(root.shareTimeline());
        const records = session.records();
        expect(records).toMatchObject(payments);
        for (const [i, row] of records.entries()) {
          const before = session.inspectStep(i);
          const after = session.inspectStep(i + 1);
          if (i % 3 === 0) {
            expect(row.outcome).toBe("declined");
            expect(after).toEqual({
              ...before,
              declined: [...before.declined, row.id],
            });
          } else {
            expect(row.outcome).toBe("completed");
            expect(after.declined).toEqual(before.declined);
            expect(after.completed.map(({ id }) => id)).toEqual([
              ...before.completed.map(({ id }) => id),
              row.id,
            ]);
            expect(after.balances).toEqual({
              [row.from]: before.balances[row.from] - row.cents,
              [row.to]: before.balances[row.to] + row.cents,
            });
          }
        }
      },
    ),
    { seed: 13 },
  );
});
