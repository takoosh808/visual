import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function withProfiles(chromium, url, runJourney) {
  const root = await mkdtemp(join(tmpdir(), "pencil-restart-"));
  const errors = [];
  async function session(profile, status, run) {
    const context = await chromium.launchPersistentContext(
      join(root, profile),
      {
        channel: "msedge",
        reducedMotion: "reduce",
      },
    );
    try {
      context.setDefaultTimeout(6000);
      const page = await context.newPage();
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(url);
      await page
        .locator("#save")
        .filter({ hasText: status })
        .waitFor({ state: "attached" });
      return await run(page);
    } finally {
      // Closing the persistent context terminates its browser before reopening the profile.
      await context.close();
    }
  }
  try {
    await runJourney(session);
    assert.deepEqual(errors, []);
  } finally {
    await rm(root, { recursive: true, force: true, maxRetries: 5 });
  }
}

export async function verifyRestart(chromium, url) {
  await withProfiles(chromium, url, async (session) => {
    const ink = (page, selector) =>
      page.locator(selector).evaluate((canvas) => canvas.toDataURL());
    async function unpaid(page) {
      assert.equal(await page.textContent("#you"), "$25.00");
      assert.equal(await page.textContent("#friend"), "$0.00");
    }
    const prediction = await session("learner", "Ready", async (page) => {
      await unpaid(page);
      const blank = await ink(page, "#answer");
      const canvas = page.locator("#answer");
      await canvas.scrollIntoViewIfNeeded();
      const { x, y, width, height } = await canvas.boundingBox();
      await page.mouse.move(x + width * 0.25, y + height * 0.4);
      await page.mouse.down();
      await page.mouse.move(x + width * 0.45, y + height * 0.6, { steps: 8 });
      await page.mouse.up();
      const written = await ink(page, "#answer");
      assert.ok(written !== blank);
      await page.click(".primary");
      await page.locator("#mode").waitFor({ state: "hidden" });
      return { blank, written };
    });
    await session("learner", "Resumed locally", async (page) => {
      await unpaid(page);
      assert.ok((await ink(page, "#answer")) === prediction.written);
      await page.click(".primary");
      await page.locator(".primary").waitFor({ state: "hidden" });
    });
    await session("learner", "Resumed locally", async (page) => {
      assert.equal(await page.textContent("#you"), "$15.00");
      assert.equal(await page.textContent("#friend"), "$10.00");
      assert.ok(await page.isHidden(".primary"));
      await page.click(".book");
      assert.ok((await ink(page, "#copy")) === prediction.written);
      assert.match(await page.textContent("#record"), /\$10\.00 paid/);
    });
    await session("visitor", "Ready", async (page) => {
      await unpaid(page);
      assert.ok((await ink(page, "#answer")) === prediction.blank);
    });
    console.log(
      "Restored handwritten prediction and payment across Edge restarts, isolated fresh profile",
    );
  });
}
