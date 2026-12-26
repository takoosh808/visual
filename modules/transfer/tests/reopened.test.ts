import { expect, test } from "vitest";
import {
  importExperiment,
  reconcile,
  replay,
  startSession,
} from "../src/public.js";

test("a reopened branch reconciles after editing and survives another save", () => {
  const opening = { A: 830, B: 70 };
  const first = { id: 1, from: "B", cents: 71 };
  const second = { id: 2, from: "A", cents: 860 };
  const original = { opening, attempts: [first, second] };
  const root = startSession(original);
  const parent = root.experiment(2);
  const child = parent.experiment(2);
  const sibling = parent.experiment(1);
  const saved = root.shareTimeline({ selectedNotes: ["synthetic note"] });
  const { session, notes } = importExperiment(saved);
  expect(notes).toEqual(["synthetic note"]);

  const branch = session.branch(child.id);
  const before = branch.inspect();
  const replacement = { ...first, cents: 50 };
  const edited = { opening, attempts: [replacement, second] };
  const result = branch.replace(0, replacement);
  expect(result).toEqual(replay(edited));
  expect(result.completed.map(({ id }) => id)).toEqual([1, 2]);
  expect(reconcile(edited, before.balances).matches).toBe(false);

  const reopened = importExperiment(session.shareTimeline());
  expect(reopened.notes).toEqual([]);
  const current = reopened.session.branch(child.id).inspect();
  expect(current).toEqual(result);
  expect(reconcile(edited, current.balances).matches).toBe(true);
  expect(reopened.session.compare()).toEqual(
    root
      .compare()
      .map((row) => (row.id === child.id ? { ...row, outcome: result } : row)),
  );
  expect(reopened.session.branch(sibling.id).inspect()).toEqual(
    sibling.inspect(),
  );
});
