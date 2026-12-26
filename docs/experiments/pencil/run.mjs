import { createRequire } from "node:module";
import { createServer } from "node:http";
import { once } from "node:events";
import { resolve } from "node:path";
import { readFile } from "node:fs/promises";

const tools = createRequire(
  new URL("../chapter-play/dist/tools.cjs", import.meta.url),
);
const path = (name) => resolve(import.meta.dirname, name);
const { outputFiles } = await tools("esbuild").build({
  entryPoints: [path("chapter.mjs")],
  alias: {
    workspace: resolve(
      process.env.WORKSPACE_ENTRY ?? "modules/workspace/src/public.ts",
    ),
  },
  nodePaths: [resolve("modules/transfer/node_modules")],
  bundle: true,
  write: false,
  format: "iife",
});
const source = await readFile(path("index.html"), "utf8");
const html = source.replace(
  "<script>",
  () => "<script>\n" + outputFiles[0].text + "\n</script>\n<script>",
);
if (html === source) throw Error("Could not attach chapter adapter");
const check = process.argv.includes("--check");
const server = createServer((req, res) => {
  if (req.url !== "/") return res.writeHead(404).end();
  res
    .writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Frame-Options": "DENY",
    })
    .end(html);
});
server.listen(check ? 0 : 4188, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/";
if (check) {
  try {
    const { verify } = await import("./recovery.mjs");
    const { verifyRestart } = await import("./restart-check.mjs");
    const { chromium } = tools("playwright-core");
    const { verifyNavigation } = await import("./navigation/check.mjs");
    await verifyNavigation(chromium, url);
    await verify(chromium, url);
    await verifyRestart(chromium, url);
    const { verifyPractice } = await import("./practice/check.mjs");
    const { verifyUI } = await import("./practice/ui-check.mjs");
    await verifyPractice(chromium, url);
    await verifyUI(chromium, url);
    const { verifyRepair } = await import("./repair/check.mjs");
    await verifyRepair(chromium, url);
  } finally {
    server.close();
  }
} else console.log(url);
