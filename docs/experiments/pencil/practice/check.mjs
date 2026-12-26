import assert from "node:assert/strict";
import { withProfiles } from "../restart-check.mjs";
import { challenge } from "./challenge.mjs";

export async function verifyPractice(chromium, url) {
  await withProfiles(chromium, url, async (session) => {
    const prediction = "Private estimate";
    const reflection = "Private observation";
    const field = (page, id) => page.locator("#practice-" + id);
    async function begin(page) {
      await page.click("#mode button:nth-child(2)");
      await page.fill("#guess", "Check the two balances.");
      await page.click(".primary");
      await page.locator("#mode").waitFor({ state: "hidden" });
      await page.click(".primary");
      await field(page, "start").click();
      await field(page, "status").filter({ hasText: "Ready" }).waitFor();
    }
    async function commit(page, action) {
      await field(page, action).click();
      await field(page, "status")
        .filter({ hasText: "Saved locally" })
        .waitFor();
    }
    async function send(page, cents) {
      await field(page, "from").selectOption(challenge.target.from);
      await field(page, "amount").fill((cents / 100).toFixed(2));
      await commit(page, "send");
    }
    const mistake = challenge.target.cents + 1;
    const ledger = await session("learner", "Ready", async (page) => {
      await begin(page);
      await field(page, "prediction").fill(prediction);
      await commit(page, "keep");
      await send(page, mistake);
      await commit(page, "again");
      await send(page, challenge.target.cents);
      await field(page, "reflection").fill(reflection);
      await commit(page, "check");
      const text = await field(page, "ledger").innerText();
      for (const cents of [mistake, challenge.target.cents])
        assert.ok(text.includes((cents / 100).toFixed(2)));
      assert.ok(!text.includes(prediction) && !text.includes(reflection));
      return text;
    });
    await session("learner", "Resumed locally", async (page) => {
      assert.equal(await page.textContent("#you"), "$15.00");
      assert.equal(await page.textContent("#friend"), "$10.00");
      await field(page, "start").click();
      await field(page, "reflection").waitFor();
      await page.locator("#practice details summary").click();
      await field(page, "note").waitFor();
      assert.equal(await field(page, "note").innerText(), prediction);
      assert.equal(await field(page, "reflection").inputValue(), reflection);
      assert.equal(await field(page, "ledger").innerText(), ledger);
    });
    await session("visitor", "Ready", async (page) => {
      await begin(page);
      assert.equal(await field(page, "prediction").inputValue(), "");
      assert.equal(await field(page, "reflection").inputValue(), "");
      assert.equal(await field(page, "ledger").textContent(), "");
    });
    console.log(
      "Restored practice notes and both rounds after Edge restart, isolated fresh profile",
    );
  });
}
