import assert from "node:assert/strict";

export async function verify(chromium, url) {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    context.setDefaultTimeout(5000);
    const errors = [];
    context.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)));
    const status = (page, text) =>
      page
        .locator("#save")
        .filter({ hasText: text })
        .waitFor({ state: "attached" });
    async function open(text) {
      const p = await context.newPage();
      await p.goto(url);
      await status(p, text);
      return p;
    }
    const page = await open("Ready");
    async function stroke(selector) {
      const empty = await ink(selector);
      const box = await page.locator(selector).boundingBox();
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.6, {
        steps: 8,
      });
      await page.mouse.up();
      assert((await ink(selector)) !== empty);
    }
    const ink = (selector) =>
      page.locator(selector).evaluate((canvas) => canvas.toDataURL());
    await page.click("main .tools button:first-child");
    await stroke("main .overlay");
    await status(page, "Saved locally");
    await page.click("main .tools button:first-child");
    const sheet = await ink("main .overlay");
    await stroke("#answer");
    const answer = await ink("#answer");
    await page.click(".primary");
    await page.waitForSelector("#mode", { state: "hidden" });
    const stale = await open("Resumed locally");
    await page.click(".primary");
    await page.waitForSelector(".primary", { state: "hidden" });
    const balances = async (p) => p.locator("#you,#friend").allTextContents();
    const after = await balances(page);
    const before = await balances(stale);
    assert.notDeepEqual(after, before);
    const preview = await context.newPage();
    await preview.goto(new URL("./index.html", import.meta.url).href);
    assert.deepEqual(await balances(preview), before);
    await preview.click("#mode button:nth-child(2)");
    await preview.fill("#guess", "Compare both accounts.");
    await preview.click(".primary");
    assert.deepEqual(await balances(preview), before);
    await preview.click(".primary");
    assert.deepEqual(await balances(preview), after);
    assert.equal(
      await preview.textContent("#record"),
      await page.textContent("#record"),
    );
    await preview.close();

    await stale.click(".primary");
    await status(stale, "Not saved");
    assert.deepEqual(await balances(stale), before);
    await page.click(".book");
    await page.click("dialog .tools button:first-child");
    await stroke("dialog .overlay");
    await status(page, "Saved locally");
    const ledger = await ink("dialog .overlay");
    await page.reload();
    await status(page, "Resumed locally");
    assert.deepEqual(await balances(page), after);
    assert.equal(await ink("#answer"), answer);
    assert.equal(await ink("main .overlay"), sheet);
    await page.click(".book");
    assert.equal(await ink("#copy"), answer);
    assert.equal(await ink("dialog .overlay"), ledger);
    assert(await page.isHidden(".primary"));
    await page.click("#back");
    assert.deepEqual(errors, []);
    console.log("Restored ink and payment, rejected stale payment");
  } finally {
    await browser.close();
  }
}
