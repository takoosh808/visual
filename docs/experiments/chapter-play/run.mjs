import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const tools = createRequire(new URL("./dist/tools.cjs", import.meta.url));
const { build } = tools("esbuild");
const path = (file) => resolve(import.meta.dirname, file);
async function bundle(file, A, B, cents) {
  await build({
    entryPoints: [path("play.mjs")],
    bundle: true,
    format: "iife",
    outfile: path(file),
    define: { PRACTICE: JSON.stringify({ opening: { A, B }, cents }) },
  });
}
await bundle("dist/play.js", 2500, 0, 1000);
if (process.argv.includes("--check")) {
  const { chromium } = tools("playwright-core");
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({
      viewport: { width: 720, height: 800 },
      hasTouch: true,
    });
    page.setDefaultTimeout(4000);
    const open = () => page.goto(pathToFileURL(path("index.html")).href);
    await open();
    await page.getByRole("textbox").fill("My first prediction");
    await page.getByRole("button").click();
    await page.getByRole("button", { name: /from A/ }).click();
    await page.getByRole("button", { name: "Confirm" }).click();
    await page
      .getByText(/Attempt 1 .*Completed/)
      .first()
      .waitFor();

    await bundle("dist/sample.js", 700, 100, 400);
    await page.route("**/dist/play.js", (route) =>
      route.fulfill({
        path: path("dist/sample.js"),
        contentType: "application/javascript",
      }),
    );
    await open();
    const note = page.getByRole("textbox");
    const press = (key) => page.keyboard.press(key);
    const records = page.getByRole("listitem");
    await note.fill("   ");
    await page.getByRole("button").click();
    assert.equal(await page.locator("section").isVisible(), false);
    await note.fill("I will compare both accounts and the total.");
    await page.getByRole("button").click();
    assert.equal(await note.isEditable(), false);
    await press("Enter");
    await press("Escape");
    assert.equal(await records.count(), 0);
    await press("Space");
    await press("Enter");
    await page.locator("summary").click();
    const first = await records.first().innerText();
    assert.match(first, /Completed/);
    assert.ok(
      first.includes(
        "Before · A: $7.00 · B: $1.00. After · A: $3.00 · B: $5.00.",
      ),
    );
    await page.screenshot({ path: path("inspect.png"), fullPage: true });
    await page.getByRole("button", { name: /from A/ }).tap();
    await page.getByRole("button", { name: "Confirm" }).tap();
    await page.locator("summary").last().focus();
    await press("Enter");
    assert.match(await records.last().innerText(), /Refused/);
    assert.ok(
      (await records.last().innerText()).includes(
        "Before · A: $3.00 · B: $5.00. After · A: $3.00 · B: $5.00.",
      ),
    );
    assert.equal(await records.first().innerText(), first);
    await page.screenshot({ path: path("history.png"), fullPage: true });
    await page.getByRole("button", { name: /from B/ }).click();
    await page.getByRole("button", { name: "Confirm" }).click();
    assert.match(await records.last().innerText(), /Attempt 3 .*Completed/);
    assert.equal(await records.count(), 3);
    assert.equal(
      await note.inputValue(),
      "I will compare both accounts and the total.",
    );
  } finally {
    await browser.close();
  }
}
