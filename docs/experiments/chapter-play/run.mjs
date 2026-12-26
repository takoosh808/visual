import { createRequire } from "node:module";
import { resolve } from "node:path";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { once } from "node:events";
import assert from "node:assert/strict";

const tools = createRequire(new URL("./dist/tools.cjs", import.meta.url));
const { build } = tools("esbuild");
const path = (file) => resolve(import.meta.dirname, file);
async function bundle(file, A, B, cents, plugins = []) {
  await build({
    plugins,
    entryPoints: [path("play.mjs")],
    alias: {
      workspace: resolve(
        process.env.WORKSPACE_ENTRY ?? "modules/workspace/src/public.ts",
      ),
    },
    nodePaths: [resolve("modules/transfer/node_modules")],
    bundle: true,
    format: "iife",
    outfile: path(file),
    define: { PRACTICE: JSON.stringify({ opening: { A, B }, cents }) },
  });
}
await bundle("dist/play.js", 2500, 0, 1000);
async function serve() {
  const html = await readFile(path("index.html"));
  const script = await readFile(path("dist/play.js"));
  const server = createServer((req, res) => {
    if (req.url === "/")
      return res
        .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
        .end(html);
    if (req.url === "/dist/play.js")
      return res
        .writeHead(200, { "Content-Type": "text/javascript" })
        .end(script);
    res.writeHead(404).end();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return { server, url: "http://127.0.0.1:" + server.address().port + "/" };
}
if (process.argv.includes("--serve")) console.log((await serve()).url);
if (process.argv.includes("--check")) {
  const { chromium } = tools("playwright-core");
  const browser = await chromium.launch({ channel: "msedge" });
  const { server, url } = await serve();
  try {
    const context = await browser.newContext({
      viewport: { width: 720, height: 800 },
      hasTouch: true,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(4000);
    const open = () => page.goto(url);
    await open();
    await page.getByRole("textbox").fill("My first prediction");
    await page.getByRole("button").click();
    await page.getByRole("button", { name: /from A/ }).click();
    await page.getByRole("button", { name: "Confirm" }).click();
    await page
      .getByText(/Attempt 1 .*Completed/)
      .first()
      .waitFor();

    await bundle("dist/sample.js", 700, 100, 400, [
      {
        name: "measure-replay-work",
        setup(builder) {
          builder.onResolve({ filter: /transfer\/src\/public\.ts$/ }, (args) =>
            args.namespace === "meter"
              ? undefined
              : { path: args.path, namespace: "meter" },
          );
          builder.onLoad({ filter: /.*/, namespace: "meter" }, (args) => ({
            resolveDir: import.meta.dirname,
            contents: `import {replay as simulate} from ${JSON.stringify(args.path)};
          window.replayed = 0;
          export function replay(input) {
            window.replayed += input.attempts.length;
            return simulate(input);
          }`,
          }));
        },
      },
    ]);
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
    await page.getByText("Saved locally").waitFor();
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
    await page.getByRole("button", { name: /from A/ }).tap();
    await page.getByRole("button", { name: "Confirm" }).tap();
    await page.locator("summary").nth(1).focus();
    await press("Enter");
    assert.match(await records.last().innerText(), /Refused/);
    assert.ok(
      (await records.last().innerText()).includes(
        "Before · A: $3.00 · B: $5.00. After · A: $3.00 · B: $5.00.",
      ),
    );
    assert.equal(await records.first().innerText(), first);
    await page.getByRole("button", { name: /from B/ }).click();
    await page.getByRole("button", { name: "Confirm" }).click();
    await records.nth(2).waitFor();
    assert.match(await records.last().innerText(), /Attempt 3 .*Completed/);
    assert.equal(await records.count(), 3);
    assert.equal(
      await note.inputValue(),
      "I will compare both accounts and the total.",
    );
    await page.reload();
    await page.getByText("Resumed locally").waitFor();
    assert.equal(await records.count(), 3);
    assert.equal(
      await note.inputValue(),
      "I will compare both accounts and the total.",
    );
    await page.locator("summary").first().click();
    assert.equal(await records.first().innerText(), first);
    assert.match(await records.nth(1).innerText(), /Refused/);
    assert.equal(
      await page.evaluate(() => window.replayed),
      await records.count(),
    );
    await page.screenshot({ path: path("resumed.png"), fullPage: true });
    const stale = await context.newPage();
    stale.setDefaultTimeout(4000);
    await stale.route("**/dist/play.js", (route) =>
      route.fulfill({
        path: path("dist/sample.js"),
        contentType: "application/javascript",
      }),
    );
    await stale.goto(url);
    await stale.getByText("Resumed locally").waitFor();
    for (const tab of [page, stale]) {
      await tab.getByRole("button", { name: /from A/ }).click();
      await tab.getByRole("button", { name: "Confirm" }).click();
      await tab
        .getByText(tab === page ? "Saved locally" : /^Not saved/)
        .waitFor();
    }
    assert.equal(await stale.getByRole("listitem").count(), 3);
    await stale.reload();
    await stale.getByText("Resumed locally").waitFor();
    assert.equal(await stale.getByRole("listitem").count(), 4);
  } finally {
    server.close();
    await browser.close();
  }
}
