import { expect, test } from "vitest";
import { importExperiment, replay, startSession } from "../src/public.js";

test("appends isolate returned snapshots and reject duplicate IDs after edits", () => {
  const opening = { A: 200, B: 0 };
  const payment = { id: 3, from: "A", cents: 201 };
  const session = startSession({ opening, attempts: [payment] });
  const fork = session.experiment(1);
  const edited = { ...payment, id: 4, cents: 199 };
  fork.replace(0, edited);
  const saved = importExperiment(session.shareTimeline()).session;
  const branch = saved.branch(fork.id);
  const snapshot = branch.append(payment);
  const attempts = [edited, payment];
  expect(snapshot).toEqual(replay({ opening, attempts }));
  snapshot.balances.A = 0;
  snapshot.completed.length = 0;
  snapshot.declined.length = 0;
  const archive = saved.shareTimeline();
  for (const invalid of [edited, payment, { ...payment, id: 5, cents: -1 }]) {
    expect(() => branch.append(invalid)).toThrow();
    expect(saved.shareTimeline()).toEqual(archive);
  }
  const refund = { id: 5, from: "B", cents: 1 };
  expect(branch.append(refund)).toEqual(
    replay({ opening, attempts: [...attempts, refund] }),
  );
  expect(saved.inspect()).toEqual(session.inspect());
});
