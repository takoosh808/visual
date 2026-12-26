import assert from "node:assert/strict";
import { withProfiles } from "../restart-check.mjs";
import { exercise } from "./exercise.mjs";

export async function verifyRepair(chromium, url) {
  await withProfiles(chromium, url, async (session) => {
    const money = (cents) => (cents / 100).toFixed(2);
    const corrected = { A: 2225, B: 1525 };
    const first = "First private explanation";
    const final = "Revised private explanation";
    const differs = "The copy still differs";
    const matches = "The copy matches";
    const status = (page, message) =>
      page.locator("#repair-status").filter({ hasText: message }).waitFor();

    async function prepare(page) {
      await page.click("#mode button:nth-child(2)");
      await page.fill("#guess", "Lunch prediction");
      await page.click(".primary");
      await page.locator("#mode").waitFor({ state: "hidden" });
      await page.click(".primary");
      await page.click("#practice-start");
      await page.fill("#practice-prediction", "Practice prediction");
      await page.click("#practice-keep");
      await page.selectOption("#practice-from", "A");
      await page.fill("#practice-amount", "1.00");
      await page.click("#practice-send");
      await page.locator("#practice-ledger li").waitFor();
    }
    async function read(page, expected, note, message) {
      await page.click("#repair-start");
      await status(page, message);
      assert.equal(
        await page.locator("#repair-ledger li").count(),
        exercise.history.attempts.length,
      );
      for (const key of ["A", "B"])
        assert.equal(
          await page.inputValue("#repair-" + key),
          money(expected[key]),
        );
      assert.equal(await page.inputValue("#repair-reflection"), note);
    }
    async function write(page, amounts, note, message) {
      for (const key of ["A", "B"])
        await page.fill("#repair-" + key, money(amounts[key]));
      await page.fill("#repair-reflection", note);
      await page.click("#repair-check");
      await status(page, message);
    }
    const ledger = await session("learner", "Ready", async (page) => {
      await prepare(page);
      const records = await page.innerText("#practice-ledger");
      await read(page, exercise.copy, "", "Ready");
      await write(page, exercise.copy, first, "Saved locally. " + differs);
      await page.fill("#repair-reflection", "Unsaved draft");
      return records;
    });
    await session("learner", "Resumed locally", async (page) => {
      const stale = await page.context().newPage();
      await stale.goto(url);
      for (const tab of [page, stale]) {
        await tab.click("#practice-start");
        await read(tab, exercise.copy, first, "Resumed locally. " + differs);
      }
      await write(page, corrected, final, "Saved locally. " + matches);
      await write(stale, exercise.copy, "Stale edit", "Not saved.");
      assert(await stale.isDisabled("#repair-check"));
      await page.click("#repair-close");
      assert.equal(await page.innerText("#practice-ledger"), ledger);
    });
    await session("learner", "Resumed locally", async (page) => {
      await page.click("#practice-start");
      await page.locator("#practice-ledger li").waitFor();
      assert.equal(await page.innerText("#practice-ledger"), ledger);
      await read(page, corrected, final, "Resumed locally. " + matches);
    });
    await session("visitor", "Ready", async (page) => {
      await prepare(page);
      await read(page, exercise.copy, "", "Ready");
    });
    console.log(
      "Restored checked repairs, rejected a stale edit and isolated practice and visitor records",
    );
  });
}
