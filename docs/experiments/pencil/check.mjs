import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(
  new URL("../chapter-play/dist/tools.cjs", import.meta.url),
);
const { chromium } = require("playwright-core");
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 940 } });
  p.setDefaultTimeout(3000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const dir = "docs/experiments/pencil/";
  await p.goto(
    require("url").pathToFileURL(require("path").resolve(dir + "index.html"))
      .href,
  );
  await p.waitForSelector("#pencil:not([hidden])");
  async function stroke(sel) {
    const r = await p.locator(sel).boundingBox();
    await p.mouse.move(r.x + r.width * 0.21, r.y + r.height * 0.55);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width * 0.25, r.y + r.height * 0.35, {
      steps: 15,
    });
    await p.mouse.up();
  }
  const marked = (sel) =>
    p.locator(sel).evaluate((c) =>
      c
        .getContext("2d")
        .getImageData(0, 0, c.width, c.height)
        .data.some((x) => x),
    );
  await p.click("main .tools button:first-child");
  await stroke("main .overlay");
  assert(await marked("main .overlay"));
  await p.click("main .tools button:last-child");
  assert(!(await marked("main .overlay")));
  await p.click("main .tools button:first-child");
  if (process.argv.includes("--screenshots"))
    await p.screenshot({ path: dir + "writing.png", fullPage: true });
  await p.click(".primary");
  assert(await p.isVisible("#mode"));
  const box = await p.locator("#answer").boundingBox();
  for (const points of [
    [
      [0, 40],
      [12, 0],
      [24, 40],
    ],
    [
      [5, 25],
      [20, 24],
    ],
    [
      [36, 20],
      [57, 20],
    ],
    [
      [46, 9],
      [46, 31],
    ],
    [
      [70, 1],
      [69, 40],
      [87, 39],
      [94, 32],
      [91, 23],
      [72, 20],
      [88, 18],
      [92, 8],
      [85, 1],
      [70, 1],
    ],
  ]) {
    for (const [i, [x, y]] of points.entries()) {
      await p.mouse.move(box.x + 24 + x, box.y + 26 + y, { steps: i ? 5 : 1 });
      if (!i) await p.mouse.down();
    }
    await p.mouse.up();
  }
  assert(await marked("#answer"));
  await p.click("#mode button:nth-child(2)");
  await p.fill("#guess", "draft");
  await p.click("#mode button:first-child");
  assert(await marked("#answer"));
  await p.click(".primary");
  await p.click(".book");
  await p.waitForSelector("#pencil[hidden]", { state: "attached" });
  assert(await marked("#copy"));
  if (process.argv.includes("--screenshots"))
    await p.screenshot({ path: dir + "ledger.png", fullPage: true });
  await p.click("dialog .tools button:first-child");
  await stroke("dialog .overlay");
  assert(await marked("dialog .overlay"));
  await p.keyboard.press("Escape");
  await p.click(".primary");
  await p.click(".book");
  assert(await marked("dialog .overlay"));
  await p.click("#back");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 375, height: 810 });
  await p.reload();
  await p.click("#mode button:nth-child(2)");
  await p.keyboard.type("typed prediction");
  await p.click(".primary");
  await p.click(".book");
  assert((await p.innerText("#note")).includes("typed prediction"));
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 375));
  assert.deepEqual(errors, []);
  console.log("pass");
} finally {
  await b.close();
}
