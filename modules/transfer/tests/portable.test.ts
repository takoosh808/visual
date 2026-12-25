import { test, expect } from "vitest";
import { startSession, importExperiment } from "../src/public.js";
const pay = { from: "A", id: 1, cents: 150 };
const base = {
  opening: { A: 200, B: 0 },
  attempts: [pay, { ...pay, id: 2, cents: 75 }],
};

test("a shared experiment retains declined inputs and stays editable", () => {
  const root = startSession(base);
  const copy = importExperiment(root.share());
  expect(copy.session.compare()).toEqual(root.compare());
  expect(
    copy.session.experiment(2).replace(0, { ...pay, cents: 100 }).balances.A,
  ).toBe(25);
  expect(root.compare()).toHaveLength(1);
});

test("sharing one branch omits relatives and notes unless selected", () => {
  const root = startSession(base);
  const branch = root.experiment(1);
  root.append({ ...pay, id: 999, cents: 1 });
  const file = branch.share();
  expect(file).not.toContain("999");
  expect(importExperiment(file).notes).toEqual([]);
  const withNote = importExperiment(branch.share({ selectedNotes: ["keep"] }));
  expect(withNote.notes).toEqual(["keep"]);
  expect(withNote.session.share()).not.toContain("keep");
  expect(() => branch.share({ notes: ["private"] })).toThrow();
});

test("full timeline preserves fork snapshots after later edits", () => {
  const root = startSession(base);
  const a = root.experiment(2);
  a.experiment(2);
  a.replace(0, { ...pay, cents: 100 });
  root.experiment(0);
  const file = root.shareTimeline();
  const restored = importExperiment(file).session;
  expect(restored.compare()).toEqual(root.compare());
  expect(restored.branch(2).replace(0, { ...pay, cents: 50 }).balances.A).toBe(
    75,
  );
  expect(restored.branch(1).inspect().balances.A).toBe(25);
  expect(() => restored.branch(0)).toThrow();
  expect(() =>
    importExperiment(file.replace('"parentId":0', '"parentId":1')),
  ).toThrow();
});

test("reject invalid versions, unrecognized fields, broken inputs and oversize text", () => {
  const file = startSession(base).share();
  for (const value of [
    "{",
    file.replace('"version":1', '"version":2'),
    file.replace('"cents":150', '"cents":0'),
    file.replace("{", '{"extra":1,'),
    " ".repeat(2000000) + file,
  ])
    expect(() => importExperiment(value)).toThrow();
});
