// Run after building #7, #14 and #16 together. Pass the build root and a directory containing Playwright.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const [root = ".", tools = "."] = process.argv.slice(2);
const { chromium } = createRequire(resolve(tools, "package.json"))(
  "playwright",
);
const browser = await chromium.launch({ channel: "msedge" });
try {
  const context = await browser.newContext({
    viewport: { width: 760, height: 440 },
  });
  const origin = "https://classroom.test";
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === "/")
      return route.fulfill({
        contentType: "text/html",
        body: `<!doctype html><meta charset=utf-8><style>body{background:#fff7df;color:#193d44;font:20px system-ui;margin:44px}h1{font-size:32px}p{border-bottom:1px solid #c5d6c6;padding-bottom:12px}b{color:#126847;margin-right:24px}</style><script type=importmap>{"imports":{"zod":"/zod/index.js"}}</script><h1>Workspace recovery · Edge</h1>`,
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
  const original = await page.evaluate(async () => {
    const { startSession } = await import("/transfer/public.js");
    const { openWorkspace } = await import("/workspace/public.js");
    const db = await openWorkspace(indexedDB);
    const session = startSession({
      opening: { A: 200, B: 0 },
      attempts: [
        { id: 1, from: "A", cents: 150 },
        { id: 2, from: "A", cents: 75 },
      ],
    });
    session.experiment(2);
    session.experiment(1);
    await db.save({
      name: "trial",
      base: 0,
      content: session.shareTimeline({ selectedNotes: ["private-marker"] }),
      checkpoint: "start",
    });
    db.close();
    return session.compare();
  });
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto(origin);
  const checks = await reopened.evaluate(async (original) => {
    const { importExperiment, reconcile } = await import("/transfer/public.js");
    const { openWorkspace } = await import("/workspace/public.js");
    const db = await openWorkspace(indexedDB);
    const { session, notes } = importExperiment(
      (await db.read("trial")).content,
    );
    const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const intact = equal(session.compare(), original);
    const edited = session.branch(1);
    const result = edited.replace(0, { id: 1, from: "A", cents: 100 });
    const observed = { A: 25, B: 175 };
    const scenario = JSON.parse(edited.share()).root;
    const shared = session.shareTimeline();
    await db.save({ name: "trial", base: 1, content: shared });
    await db.restore("trial", "start", "copy");
    const copy = importExperiment((await db.read("copy")).content);
    const saved = importExperiment((await db.read("trial")).content);
    db.close();
    return {
      "Reopened all branches in a fresh tab": intact,
      "Edited a branch without changing its sibling":
        equal(saved.session.branch(2).inspect(), original[2].outcome) &&
        equal(saved.session.branch(1).inspect(), result) &&
        result.completed.length === 2,
      "Reconciled records and detected a mismatch":
        equal(result.balances, observed) &&
        reconcile(scenario, observed).matches &&
        !reconcile(scenario, { A: 24, B: 176 }).matches,
      "Excluded private notes on re-export":
        notes[0] === "private-marker" &&
        !shared.includes("private-marker") &&
        saved.notes.length === 0,
      "Restored the original checkpoint separately": equal(
        copy.session.compare(),
        original,
      ),
    };
  }, original);
  for (const [label, ok] of Object.entries(checks))
    assert.equal(ok, true, label);
  await reopened.evaluate((labels) => {
    for (const label of labels) {
      const row = document.createElement("p");
      const status = document.createElement("b");
      status.textContent = "PASS";
      row.append(status, label);
      document.body.append(row);
    }
  }, Object.keys(checks));
  await reopened.screenshot({ path: "docs/experiments/recovery.png" });
  console.log(checks);
} finally {
  await browser.close();
}
