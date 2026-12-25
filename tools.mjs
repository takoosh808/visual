import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
const root = dirname(fileURLToPath(import.meta.url));
const win = process.platform === "win32";
const pkg = "node-" + (win ? "win" : process.platform) + "-" + process.arch;
const cache = join(homedir(), ".repo-kit", pkg + "-24.24.0-10.34.10");
const base = join(cache, "node_modules");
const node = join(base, pkg, win ? "bin/node.exe" : "bin/node");
const pnpm = join(base, "pnpm/bin/pnpm.cjs");
function run(command, args, cwd, env = process.env) {
  const r = spawnSync(command, args, { cwd, env, stdio: "inherit" });
  if (r.error) throw r.error;
  if (r.status !== 0) process.exit(r.status ?? 1);
}
if (!existsSync(node) || !existsSync(pnpm)) {
  mkdirSync(cache, { recursive: true });
  const args = [
    "install",
    "--no-save",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    pkg + "@24.24.0",
    "pnpm@10.34.10",
  ];
  if (win) run("cmd.exe", ["/d", "/c", "npm.cmd", ...args], cache);
  else run("npm", args, cache);
}
const env = { ...process.env };
const pathKey =
  Object.keys(env).find((k) => k.toLowerCase() === "path") ?? "PATH";
env[pathKey] = dirname(node) + (win ? ";" : ":") + env[pathKey];
run(node, [pnpm, ...process.argv.slice(2)], root, env);
