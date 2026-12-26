import assert from "node:assert/strict";
import { challenge } from "./challenge.mjs";

export async function verifyUI(chromium, url) {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const field = (name) => page.locator("#practice-" + name);
    const enter = async (name) => field(name).press("Enter");
    const message = (text) =>
      field("status").filter({ hasText: text }).waitFor();
    await page.goto(url);
    assert(await field("start").isHidden());
    await page.locator("#mode button:nth-child(2)").press("Enter");
    await page.fill("#guess", "Compare the accounts");
    await page.press(".primary", "Enter");
    await page.locator("#mode").waitFor({ state: "hidden" });
    await page.press(".primary", "Enter");
    await field("start").waitFor();
    await page.evaluate(() => {
      indexedDB.open = () => {
        throw Error("Storage temporarily unavailable");
      };
    });
    await enter("start");
    await message("Not saved");
    assert(await field("plan").isHidden());
    assert(await field("work").isHidden());
    await enter("back");
    await page.evaluate(() => {
      delete indexedDB.open;
    });
    await enter("start");
    await field("prediction").waitFor();
    assert.equal(
      await page.getByRole("dialog", { name: challenge.title }).count(),
      1,
    );
    if (process.argv.includes("--screenshots"))
      await page
        .locator("#practice")
        .screenshot({ path: "docs/experiments/pencil/practice/worksheet.png" });
    await page.setViewportSize({ width: 320, height: 568 });
    const fits = () =>
      page
        .locator("#practice")
        .evaluate((el) => el.scrollWidth <= el.clientWidth);
    assert(await fits());
    await field("prediction").fill("  ");
    await enter("keep");
    assert(await field("work").isHidden());
    await field("prediction").fill("My estimate");
    await enter("keep");
    await message("Prediction kept");
    assert(await field("from").evaluate((el) => document.activeElement === el));
    const { from, cents } = challenge.target;
    await field("from").selectOption(from);
    for (const bad of ["0", "1.005", "-10", "1e2"]) {
      await field("amount").fill(bad);
      await enter("amount");
      assert(await field("amount").evaluate((el) => !el.validity.valid));
      assert(await field("ledger").isHidden());
    }
    async function pay(value, count) {
      await field("amount").fill((value / 100).toFixed(2));
      await enter("amount");
      await field("ledger")
        .locator("li")
        .nth(count - 1)
        .waitFor();
    }
    await pay(challenge.opening[from] + 1, 1);
    await message("Declined");
    assert(await fits());
    await pay(1, 2);
    await field("reflection").fill("My observation");
    assert(await field("unsaved").isVisible());
    await enter("check");
    await message("Review the latest round");
    assert(await field("unsaved").isHidden());
    await pay(cents - 1, 3);
    await enter("check");
    await message("more than one payment");
    await enter("again");
    await message("New round");
    await pay(cents, 4);
    await enter("check");
    await message("one payment matching");
    await page.keyboard.press("Escape");
    assert(
      await field("start").evaluate((el) => el === document.activeElement),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Practice keyboard, narrow viewport, validation and feedback checks passed",
    );
  } finally {
    await browser.close();
  }
}
