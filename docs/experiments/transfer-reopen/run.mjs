import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";

const tools = createRequire(new URL("./dist/run.cjs", import.meta.url));
const { chromium } = tools("playwright-core");
const { build } = tools("esbuild");
const folder = import.meta.dirname;

test("practice survives closing the page and stale saves", async (t) => {
  const { outputFiles } = await build({
    entryPoints: [resolve(folder, "app.mjs")],
    alias: {
      workspace: resolve(
        process.env.WORKSPACE_ENTRY ?? "modules/workspace/src/public.ts",
      ),
    },
    nodePaths: [resolve("modules/transfer/node_modules")],
    bundle: true,
    write: false,
    format: "esm",
  });
  const html = await readFile(resolve(folder, "index.html"));
  const server = createServer(({ url }, res) => {
    if (url === "/app.js")
      return res
        .writeHead(200, { "Content-Type": "text/javascript" })
        .end(outputFiles[0].contents);
    if (url === "/")
      return res
        .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
        .end(html);
    res.writeHead(404).end();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const browser = await chromium.launch({ channel: "msedge" });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 560, height: 420 },
  });
  context.setDefaultTimeout(5000);
  async function open(message) {
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.getByText(message, { exact: true }).waitFor();
    return page;
  }
  const first = await open("Ready");
  const stale = await open("Ready");
  await first.locator("#choose").click();
  await first.locator("#cancel").click();
  assert.equal(await first.getByRole("listitem").count(), 0);
  await first.keyboard.press("Enter");
  await first.keyboard.press("Space");
  await first.getByText("Saved locally").waitFor();
  await first.screenshot({ path: resolve(folder, "saved.png") });
  await first.close();

  const reopened = await open("Reopened saved practice");
  assert.equal(
    await reopened.locator("#balances").innerText(),
    "A $3.00 · B $4.00",
  );
  assert.deepEqual(await reopened.getByRole("listitem").allTextContents(), [
    "From A · $3.00 · Completed",
  ]);
  await reopened.screenshot({ path: resolve(folder, "reopened.png") });
  async function send(page) {
    await page.locator("#choose").click();
    await page.locator("#confirm").click();
  }
  await send(reopened);
  await reopened.getByText("Saved locally").waitFor();
  await send(stale);
  await stale.getByText(/Could not save/).waitFor();
  await stale.reload();
  await stale.getByText("Reopened saved practice").waitFor();
  assert.equal(await stale.getByRole("listitem").count(), 2);
  assert.equal(
    await stale.locator("#balances").innerText(),
    "A $0.00 · B $7.00",
  );
});
