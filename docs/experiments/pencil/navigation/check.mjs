import assert from "node:assert/strict";

export async function verifyNavigation(chromium, url) {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const nav = page.locator('nav[aria-label="Classroom"]');
    const enter = (selector) => page.locator(selector).press("Enter");
    const status = (selector, text) =>
      page.locator(selector).filter({ hasText: text }).waitFor();
    async function checkPage(name) {
      await page.waitForURL(url + "#" + name);
      await page.locator("#" + name + " h1").waitFor();
      assert(await page.locator("main").isHidden());
      assert.equal(
        await nav.locator('[aria-current="page"]').getAttribute("href"),
        "#" + name,
      );
      const directory = page.locator("#" + name);
      assert.doesNotMatch(
        (await page.title()) + " " + (await directory.innerText()),
        /\s\?|\w\?\w|\uFFFD/u,
      );
      assert(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      );
    }
    async function navigate(name) {
      await nav.locator('a[href="#' + name + '"]').press("Enter");
      await checkPage(name);
    }

    await page.goto(url);
    await status("#save", "Ready");
    await enter("#mode button:nth-child(2)");
    const draft = "A thought before leaving the lesson";
    await page.fill("#guess", draft);
    await navigate("chapters");
    await navigate("problems");
    await page.goBack();
    await checkPage("chapters");
    await enter('#chapters a[href="#lesson"]');
    await page.waitForURL(url + "#lesson");
    await page.locator("#guess").waitFor();
    assert.equal(await page.inputValue("#guess"), draft);

    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(url + "#problems");
    await page.reload();
    await checkPage("problems");
    await enter("#open-films");
    await status("#repair-status", "Ready");
    assert(await page.locator("#practice").isHidden());
    assert(await page.locator("#repair-reflection").isEditable());
    await page.keyboard.press("Escape");
    await page.locator("#repair").waitFor({ state: "hidden" });
    assert(await page.locator("#open-films:focus").isVisible());

    await enter("#open-posters");
    await status("#practice-status", "Ready");
    const note = "Keep this practice prediction";
    await page.fill("#practice-prediction", note);
    await enter("#practice-keep");
    await status("#practice-status", "Saved locally");
    await enter("#practice-back");
    await page.locator("#practice").waitFor({ state: "hidden" });
    assert(await page.locator("#open-posters:focus").isVisible());
    await navigate("chapters");
    await page.reload();
    await checkPage("chapters");
    await navigate("problems");
    await enter("#open-posters");
    await status("#practice-status", "Resumed locally");
    await enter("#practice details summary");
    assert.equal(await page.innerText("#practice-note"), note);
    await page.selectOption("#practice-from", "B");
    await page.fill("#practice-amount", "1.00");
    await enter("#practice-send");
    const invitation = page.getByRole("region", { name: "A new practice scenario" });
    await invitation.waitFor();
    const film = invitation.getByRole("button", { name: /practice.*film club/i });
    assert.equal(await film.evaluate((button) => button.form), null);
    await film.press("Enter");
    await status("#repair-status", "Ready");
    assert.equal(await page.innerText("#repair-close"), "Back to practice");
    await enter("#repair-close");
    assert(await film.evaluate((button) => button === document.activeElement));
    await page.keyboard.press("Escape");
    await navigate("chapters");
    await enter('#chapters a[href="#lesson"]');
    await page.locator("#mode").waitFor();
    assert.equal(await page.innerText("#you"), "$25.00");
    assert.equal(await page.innerText("#friend"), "$0.00");
    assert.deepEqual(errors, []);
    console.log(
      "Classroom navigation, history, direct access and isolated practice passed in Edge",
    );
  } finally {
    await browser.close();
  }
}
