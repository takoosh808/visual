// Run node --test docs/experiments/transfer-controls/controls.mjs with NODE_PATH pointing to a temporary
// node_modules containing playwright-core 1.58.2. Requires installed Edge.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { once } from "node:events";
import { test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright-core");

test("disposable transfer controls in Edge", async (t) => {
  const html = await readFile(new URL("./index.html", import.meta.url));
  const server = createServer((request, response) => {
    if (request.url !== "/") return response.writeHead(404).end();
    response
      .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      .end(html);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const browser = await chromium.launch({ channel: "msedge" });
  t.after(() => browser.close());

  for (const input of ["Enter", "Space", "click", "tap"]) {
    await t.test(input, async (scenario) => {
      const page = await browser.newPage({ hasTouch: input === "tap" });
      scenario.after(() => page.close());
      page.setDefaultTimeout(4000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      const button = (name) => page.getByRole("button", { name, exact: true });
      const status = page.getByRole("status");
      const records = page.getByRole("listitem");
      const a = "Send 1000 cents from A to B";
      const b = "Send 1000 cents from B to A";
      const press = (key) => page.keyboard.press(key);
      const keyboard = input === "Enter" || input === "Space";

      async function focused(name) {
        assert.ok(
          await button(name).evaluate((node) => node.matches(":focus")),
          name,
        );
      }

      async function activate(name) {
        if (keyboard) {
          await focused(name);
          await press(input);
        } else {
          await button(name)[input]();
        }
      }

      if (keyboard) await press("Tab");
      if (input === "Enter") {
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        assert.equal(
          await records.count(),
          0,
          "holding Enter must not confirm",
        );
      } else {
        await activate(a);
      }
      await focused("Confirm");
      assert.equal(await status.innerText(), "Selected: " + a);
      if (keyboard) await press("Tab");
      await activate("Cancel");
      await focused(a);
      assert.equal(await status.innerText(), "Cancelled: " + a);
      assert.equal(await records.count(), 0);
      assert.equal(await button("Confirm").count(), 0);

      if (keyboard) {
        await activate(a);
        await press("Escape");
        await focused(a);
        assert.equal(await button("Cancel").count(), 0);
        await press("Tab");
      }
      await activate(b);
      assert.equal(await records.count(), 0);
      await activate("Confirm");
      await focused(b);
      assert.equal(await status.innerText(), "Confirmed: " + b);
      assert.deepEqual(await records.allTextContents(), [b]);
      assert.equal(await button("Confirm").count(), 0);
      assert.deepEqual(errors, []);
    });
  }
});
