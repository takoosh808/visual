import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const tools = createRequire(
  new URL("../chapter-play/dist/tools.cjs", import.meta.url),
);
const browser = await tools("playwright-core").chromium.launch({
  channel: "msedge",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 940 },
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(
    process.argv[2]
      ? pathToFileURL(process.argv[2]).href
      : new URL("index.html", import.meta.url).href,
  );
  const clock = await page.evaluate(() => {
    const pencil = document.querySelector("#pencil");
    const frames = new Map();
    let id = 0;
    window.requestAnimationFrame = (cb) => {
      frames.set(++id, cb);
      return id;
    };
    window.cancelAnimationFrame = (key) => frames.delete(key);
    performance.now = () => 0;
    function measure(trigger, scope) {
      document.querySelector(trigger).click();
      // Cycle 8 timing depends on rendered widths, including the local handwriting font.
      const original = [...document.querySelectorAll(scope + " [data-sketch]")]
        .filter(
          (el) =>
            el.getClientRects().length &&
            (el.offsetWidth || el instanceof SVGElement),
        )
        .reduce(
          (sum, el) =>
            sum +
            (el.matches(".card,.bill")
              ? 620
              : Math.min(410, 120 + el.getBoundingClientRect().width / 2)),
          0,
        );
      const expected = original / 1.15 / 1.3;
      const visible = [0, expected - 1, expected + 1].map((time) => {
        const pending = [...frames.values()];
        frames.clear();
        for (const frame of pending) frame(time);
        return !pencil.hasAttribute("hidden");
      });
      return { original, expected, visible };
    }
    return [measure("#replay", "body"), measure(".book", "dialog")];
  });
  console.log("Worksheet and ledger", clock);
  for (const result of clock)
    assert.deepEqual(result.visible, [true, true, false]);
  await page.reload();
  async function cursor(selector) {
    const value = await page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).cursor);
    assert.match(
      value,
      /^url\("data:image\/svg\+xml,.*"\) 0 31, auto$/,
      selector,
    );
  }
  async function ink(selector) {
    await cursor(selector);
    const canvas = page.locator(selector);
    const box = await canvas.boundingBox();
    const x = Math.round(box.x + box.width * 0.3),
      y = Math.round(box.y + box.height * 0.25);
    const alpha = () =>
      canvas.evaluate(
        (c, { x, y }) => {
          const r = c.getBoundingClientRect();
          return c
            .getContext("2d")
            .getImageData(
              ((x - r.left) * c.width) / r.width,
              ((y - r.top) * c.height) / r.height,
              1,
              1,
            ).data[3];
        },
        { x, y },
      );
    assert.equal(await alpha(), 0);
    assert(
      await canvas.evaluate(
        (el, { x, y }) => document.elementFromPoint(x, y) === el,
        { x, y },
      ),
      selector,
    );
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 10, y);
    await page.mouse.up();
    assert.ok(await alpha(), selector);
  }
  for (const selector of [
    "html",
    "body",
    "main",
    ".card",
    ".primary",
    ".book",
    "#guess",
  ])
    await cursor(selector);
  await page.click("main .tools button:first-child");
  await ink("main .overlay");
  await page.click("main .tools button:first-child");
  await ink("#answer");
  await page.click(".book");
  await cursor("dialog");
  await cursor("#back");
  await page.click("dialog .tools button:first-child");
  await ink("dialog .overlay");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
