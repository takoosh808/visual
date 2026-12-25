// Run after building #7 and #16 together. Pass the build root and a directory containing Playwright.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const [root = ".", tools = "."] = process.argv.slice(2);
const { chromium } = createRequire(resolve(tools, "package.json"))(
  "playwright",
);
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
const profile = await mkdtemp(resolve(tmpdir(), "visual-restart-"));
async function launch(action) {
  const context = await chromium.launchPersistentContext(profile, {
    channel: "msedge",
    viewport: { width: 760, height: 470 },
  });
  try {
    const cdp = await context.browser().newBrowserCDPSession();
    const { processInfo } = await cdp.send("SystemInfo.getProcessInfo");
    const pid = processInfo.find((p) => p.type === "browser").id;
    const origin = "https://classroom.test";
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === "/")
        return route.fulfill({
          contentType: "text/html",
          body: `<!doctype html><meta charset=utf-8><style>body{background:#fff7df;color:#193d44;font:20px system-ui;margin:44px}h1{font-size:32px}p{border-bottom:1px solid #c5d6c6;padding-bottom:12px}b{color:#126847;margin-right:24px}</style><script type=importmap>{"imports":{"zod":"/zod/index.js"}}</script><h1>Process restart · Edge</h1>`,
        });
      const match = /^\/(transfer|workspace|zod)\/([a-zA-Z0-9_/-]+\.js)$/.exec(
        url.pathname,
      );
      if (!match) return route.abort();
      const folder =
        match[1] === "zod"
          ? "modules/transfer/node_modules/zod"
          : "modules/" + match[1] + "/dist";
      return route.fulfill({
        path: resolve(root, folder, match[2]),
        contentType: "text/javascript",
      });
    });
    const page = await context.newPage();
    await page.goto(origin);
    return await action(page, pid);
  } finally {
    await context.close();
  }
}

const before = await launch(async (page, pid) => ({
  pid,
  data: await page.evaluate(async () => {
    const { startSession } = await import("/transfer/public.js");
    const { openWorkspace } = await import("/workspace/public.js");
    const db = await openWorkspace(indexedDB);
    const root = startSession({
      opening: { A: 400, B: 100 },
      attempts: [{ id: 1, from: "A", cents: 300 }],
    });
    const branch = root.experiment(1);
    branch.experiment(1);
    const original = root.compare();
    await db.save({
      name: "trial",
      base: 0,
      checkpoint: "initial",
      content: root.shareTimeline({ selectedNotes: ["private-marker"] }),
    });
    branch.append({ id: 2, from: "B", cents: 20 });
    await db.save({ name: "trial", base: 1, content: root.shareTimeline() });
    db.close();
    return { original, latest: root.compare() };
  }),
}));
assert.throws(() => process.kill(before.pid, 0), { code: "ESRCH" });
await launch(async (page, pid) => {
  assert.notEqual(pid, before.pid);
  const checks = await page.evaluate(async ({ original, latest }) => {
    const { importExperiment } = await import("/transfer/public.js");
    const { openWorkspace } = await import("/workspace/public.js");
    const db = await openWorkspace(indexedDB);
    const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const head = await db.read("trial");
    const restored = importExperiment(head.content);
    await db.restore("trial", "initial", "copy");
    const copy = importExperiment((await db.read("copy")).content);
    const unchanged = equal(await db.read("trial"), head);
    db.close();
    return {
      "Recovered updated timeline and nested branch":
        head.revision === 2 &&
        latest.length === 3 &&
        !equal(latest, original) &&
        equal(restored.session.compare(), latest),
      "Restored earlier checkpoint into a separate copy":
        equal(copy.session.compare(), original) && unchanged,
      "Recovered explicitly selected note in checkpoint": equal(copy.notes, [
        "private-marker",
      ]),
      "Excluded note from default exports and saved draft":
        [
          head.content,
          copy.session.share(),
          copy.session.shareTimeline(),
        ].every((text) => !text.includes("private-marker")) &&
        restored.notes.length === 0,
    };
  }, before.data);
  for (const [key, ok] of Object.entries(checks)) assert.equal(ok, true, key);
  const labels = [
    `Browser process ${before.pid} exited · restarted as ${pid}`,
    ...Object.keys(checks),
  ];
  await page.evaluate((labels) => {
    for (const label of labels) {
      const row = document.createElement("p");
      const badge = document.createElement("b");
      badge.textContent = "PASS";
      row.append(badge, label);
      document.body.append(row);
    }
  }, labels);
  await page.screenshot({ path: "docs/experiments/restart.png" });
  console.log(labels);
});
