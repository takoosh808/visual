import { expect, test } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { openWorkspace } from "../src/public.js";
const first = { name: "Lunch", base: 0, content: "v1", checkpoint: "original" };

test("reopen a draft and restore a named checkpoint into a separate experiment", async () => {
  const db = new IDBFactory();
  const one = await openWorkspace(db);
  await one.save(first);
  await one.save({ name: "Lunch", base: 1, content: "v2" });
  one.close();
  const two = await openWorkspace(db);
  expect(await two.read("Lunch")).toEqual({ revision: 2, content: "v2" });
  await two.restore("Lunch", "original", "Copy");
  expect(await two.read("Copy")).toEqual({ revision: 1, content: "v1" });
  expect(await two.names()).toEqual(["Copy", "Lunch"]);
  expect(await two.checkpoints("Lunch")).toEqual(["original"]);
  await expect(two.restore("Lunch", "original", "Lunch")).rejects.toThrow();
  expect((await two.read("Lunch"))?.content).toBe("v2");
  two.close();
});

test("one concurrent writer wins and the other keeps an explicit conflict", async () => {
  const db = new IDBFactory();
  const a = await openWorkspace(db),
    b = await openWorkspace(db);
  await a.save(first);
  const write = { name: "Lunch", base: 1, content: "alpha" };
  const results = await Promise.allSettled([
    a.save(write),
    b.save({ ...write, content: "beta" }),
  ]);
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  expect(results.filter((r) => r.status === "rejected")).toMatchObject([
    { reason: { name: "ConflictError" } },
  ]);
  expect((await a.read("Lunch"))?.revision).toBe(2);
  a.close();
  b.close();
});

test("checkpoint name collisions roll back draft and checkpoint together", async () => {
  const store = await openWorkspace(new IDBFactory());
  await store.save(first);
  await expect(
    store.save({ ...first, base: 1, content: "lost" }),
  ).rejects.toThrow();
  expect(await store.read("Lunch")).toEqual({ revision: 1, content: "v1" });
  await expect(store.restore("Lunch", "unknown", "copy")).rejects.toThrow();
  expect(await store.read("copy")).toBeUndefined();
  await expect(store.save({ ...first, name: "  " })).rejects.toThrow();
  store.close();
});
