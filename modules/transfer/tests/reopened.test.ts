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

test("a rejected edit after reopening keeps recovery and sharing isolated", () => {
  const opening = { A: 400, B: 0 };
  const first = { id: 1, from: "A", cents: 450 };
  const second = { id: 2, from: "A", cents: 80 };
  const original = startSession({ opening, attempts: [first, second] });
  const draft = original.experiment(2);
  const privateNote = "retain locally";
  const saved = original.shareTimeline({ selectedNotes: [privateNote] });
  const { session, notes } = importExperiment(saved);
  const resumed = session.branch(draft.id);
  expect(() => resumed.replace(0, second)).toThrow();
  expect(session.shareTimeline({ selectedNotes: notes })).toEqual(saved);

  const retry = resumed.experiment(2);
  const correction = { ...first, cents: 350 };
  retry.replace(0, correction);
  const edited = { opening, attempts: [correction, second] };
  const standalone = importExperiment(retry.share());
  expect(standalone.notes).toEqual([]);
  expect(standalone.session.compare()).toHaveLength(1);
  expect(standalone.session.inspect()).toEqual(replay(edited));

  const timeline = session.shareTimeline();
  expect(timeline).not.toContain(privateNote);
  const restored = importExperiment(timeline).session;
  expect(restored.records()).toEqual(original.records());
  expect(restored.branch(draft.id).records()).toEqual(draft.records());
  const recovered = restored.branch(retry.id);
  expect(recovered.records()).toEqual(standalone.session.records());
  expect(reconcile(edited, recovered.inspect().balances).matches).toBe(true);
  expect(recovered.inspect().balances).toEqual({ A: 50, B: 350 });
});
