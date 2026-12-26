// Run from the repository root with the chapter-play dist directory as argument.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const dist = resolve(process.argv[2] ?? "docs/experiments/chapter-play/dist");
const tools = createRequire(resolve(dist, "tools.cjs"));
const { build } = tools("esbuild");
const { chromium } = tools("playwright-core");
const bundle = await build({
  entryPoints: [resolve(import.meta.dirname, "storage.mjs")],
  alias: {
    workspace: resolve(
      process.env.WORKSPACE_ENTRY ??
        resolve(dist, "modules/workspace/src/public.ts"),
    ),
  },
  nodePaths: [resolve("modules/transfer/node_modules")],
  bundle: true,
  globalName: "pencil",
  write: false,
});
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage();
  await page.route("**/*", (route) =>
    route.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("https://worksheet.test/");
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const blank = { prediction: null, paid: false, page: [], ledger: [] };
  const ink = [
    [
      [3.25, 4],
      [-1, 1601],
    ],
    [[5, 6]],
  ];
  const answer = {
    ...blank,
    prediction: { kind: "text", text: "a".repeat(500) },
  };
  const paid = {
    prediction: { kind: "ink", strokes: ink },
    paid: true,
    page: ink,
    ledger: [[[7, 8]]],
  };
  const read = () => page.evaluate(async () => (await pencil.open()).initial);
  assert.equal(await read(), null);
  await page.evaluate(async (state) => {
    window.writer = await pencil.open();
    window.stale = await pencil.open();
    await writer.save(state);
  }, blank);
  assert.deepEqual(await read(), blank);
  await page.evaluate((state) => writer.save(state), answer);
  assert.deepEqual(await read(), answer);
  for (const invalid of [
    { ...blank, paid: true },
    { ...blank, page: [[]] },
    { ...blank, ledger: [[[1, 2, 3]]] },
    { ...blank, page: [[[Infinity, 0]]] },
    { ...blank, prediction: { kind: "text", text: " " } },
    { ...blank, prediction: { kind: "text", text: "x".repeat(501) } },
    { ...blank, prediction: { kind: "ink", strokes: [] } },
    { ...blank, extra: true },
  ]) {
    assert.equal(
      await page.evaluate(
        (state) =>
          writer.save(state).then(
            () => null,
            (e) => e.name,
          ),
        invalid,
      ),
      "ZodError",
    );
  }
  assert.deepEqual(await read(), answer);
  await page.evaluate((state) => writer.save(state), paid);
  assert.equal(
    await page.evaluate(
      (state) =>
        stale.save(state).then(
          () => null,
          (e) => e.name,
        ),
      blank,
    ),
    "ConflictError",
  );
  assert.deepEqual(await read(), paid);
  console.log(
    "PASS: pencil storage round trips, invalid edits and stale writes",
  );
} finally {
  await browser.close();
}
