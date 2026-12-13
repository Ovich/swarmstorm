// Run through npx, the launcher sits outside the project: it must find the Playwright of the directory it is run in.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const LAUNCHER = fileURLToPath(new URL("./watched-browser.mjs", import.meta.url));
/** Nothing answers here: the launcher stops at the app, the check right after Playwright is found. */
const NO_APP = "http://127.0.0.1:9";

const launchIn = (installed) => {
  const project = mkdtempSync(join(tmpdir(), "watched-browser-"));
  try {
    if (installed) {
      const at = join(project, "node_modules", ...installed.split("/"));
      mkdirSync(at, { recursive: true });
      writeFileSync(join(at, "package.json"), JSON.stringify({ name: installed, main: "index.js" }));
      writeFileSync(join(at, "index.js"), "module.exports = { chromium: {} };");
    }
    return spawnSync(process.execPath, [LAUNCHER, "--app", NO_APP], { cwd: project, encoding: "utf8", timeout: 20_000 }).stderr;
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
};

for (const name of ["playwright", "@playwright/test"])
  test(`finds the project's ${name} from outside the project`, () => {
    assert.match(launchIn(name), /the app does not answer/);
  });

test("a project without Playwright is told so", () => {
  assert.match(launchIn(null), /Playwright is not installed in this project/);
});
