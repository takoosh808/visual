// Build the chapter playable first. Pass its directory, including dist/play.js and dist/node_modules/playwright-core.
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

const root = resolve(process.argv[2] ?? "docs/experiments/chapter-play");
const { chromium } = createRequire(resolve(root, "dist/package.json"))(
  "playwright-core",
);
const origin = "https://practice.test";
const fresh = () => mkdtemp(resolve(tmpdir(), "visual-playable-"));
const profile = await fresh();
const prediction = "synthetic submitted marker";
const requests = [];
const errors = [];

async function launch(directory, run) {
  const context = await chromium.launchPersistentContext(directory, {
    channel: "msedge",
    serviceWorkers: "block",
  });
  try {
    context.setDefaultTimeout(6000);
    const session = await context.browser().newBrowserCDPSession();
    const { processInfo } = await session.send("SystemInfo.getProcessInfo");
    const pid = processInfo.find((p) => p.type === "browser").id;
    await context.route("**/*", (route) => {
      const request = route.request();
      const url = request.url();
      const file =
        url === origin + "/"
          ? "index.html"
          : url === origin + "/dist/play.js"
            ? "dist/play.js"
            : null;
      if (!file || request.method() !== "GET") {
        requests.push(request.resourceType());
        return route.abort();
      }
      return route.fulfill({ path: resolve(root, file) });
    });
    async function open() {
      const page = await context.newPage();
      page.on("pageerror", (e) => errors.push(e.name));
      await page.goto(origin);
      return page;
    }
    await run(open);
    return pid;
  } finally {
    await context.close();
  }
}

const status = (page, prefix) =>
  page
    .locator("#save")
    .filter({ hasText: new RegExp("^" + prefix) })
    .waitFor();
const records = (page) => page.locator("li summary").allTextContents();
const note = (page) => page.getByRole("textbox");
async function checkFresh(page) {
  await status(page, "Ready");
  assert.equal(await note(page).inputValue(), "");
  assert.deepEqual(await records(page), []);
}
async function submit(page, from) {
  await page.getByRole("button", { name: new RegExp("from " + from) }).click();
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
}
async function checkRestored(page, expected) {
  await status(page, "Resumed locally");
  assert.equal(await note(page).inputValue(), prediction);
  assert.deepEqual(await records(page), expected);
}
async function checkInterruptedSave(page, committed) {
  const balances = page.locator("output");
  const before = await balances.textContent();
  await page.evaluate(() => {
    const store = IDBObjectStore.prototype;
    const put = store.put;
    store.put = function (...args) {
      store.put = put;
      const request = put.apply(this, args);
      // A successful request still belongs to a transaction that can abort.
      request.addEventListener("success", () => {
        request.transaction.abort();
        window.abortedAfterWrite = true;
      });
      return request;
    };
  });
  await submit(page, "A");
  await status(page, "Not saved");
  assert.equal(await page.evaluate(() => window.abortedAfterWrite), true);
  assert.equal(await balances.textContent(), before);
  assert.deepEqual(await records(page), committed);
  await page.reload();
  await checkRestored(page, committed);
  assert.equal(await balances.textContent(), before);
}

async function checkBlockedStorage(page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new DOMException("Storage blocked", "SecurityError");
      },
    });
  });
  await page.reload();
  await status(page, "Cannot open local practice");
  assert.ok(await note(page).isDisabled());
  assert.ok(await page.locator("form button").isDisabled());
  assert.deepEqual(await records(page), []);
  await page.close();
}

let finalRecords;
const first = await launch(profile, async (open) => {
  const a = await open();
  await checkFresh(a);
  await note(a).fill("synthetic unsubmitted draft");
  await a.reload();
  await checkFresh(a);
  const discarded = await a.evaluate(async () => {
    const result = (request) =>
      new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    for (const { name } of await indexedDB.databases()) {
      const db = await result(indexedDB.open(name));
      try {
        for (const store of db.objectStoreNames) {
          const rows = await result(
            db.transaction(store).objectStore(store).getAll(),
          );
          if (JSON.stringify(rows).includes("synthetic unsubmitted draft"))
            return false;
        }
      } finally {
        db.close();
      }
    }
    return true;
  });
  assert.ok(discarded, "Unexpected unsubmitted draft in IndexedDB");
  await note(a).fill(prediction);
  await a.locator("form button").click();
  await status(a, "Saved locally");
  await submit(a, "A");
  await status(a, "Saved locally");
  const initial = await records(a);
  assert.equal(initial.length, 1);
  await a.reload();
  await checkRestored(a, initial);
  const b = await open();
  await checkRestored(b, initial);
  await submit(a, "B");
  await status(a, "Saved locally");
  finalRecords = await records(a);
  assert.equal(finalRecords.length, 2);
  await submit(b, "A");
  await status(b, "Not saved");
  await b.reload();
  await checkRestored(b, finalRecords);
});
assert.throws(() => process.kill(first, 0), { code: "ESRCH" });
const second = await launch(profile, async (open) => {
  const page = await open();
  await checkRestored(page, finalRecords);
  await checkInterruptedSave(page, finalRecords);
  await checkBlockedStorage(page);
  const reopened = await open();
  await checkRestored(reopened, finalRecords);
  await submit(reopened, "A");
  await status(reopened, "Saved locally");
  assert.equal((await records(reopened)).length, 3);
});
assert.notEqual(first, second);
await launch(await fresh(), async (open) => checkFresh(await open()));
assert.deepEqual(errors, []);
assert.deepEqual(requests, []);
console.log(
  "PASS: reload, stale tab, process restart, aborted write, blocked storage, continued play, fresh profile and request allowlist",
);
