// The package ships at the plugin's version (scripts/sync-version.mjs writes it), and every bin says so.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const packageRoot = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(packageRoot, "..", "..");
const versionOf = (file) => JSON.parse(fs.readFileSync(file, "utf8")).version;
const packageVersion = versionOf(path.join(packageRoot, "package.json"));

test("packages/cli's version is .claude-plugin/plugin.json's: run node scripts/sync-version.mjs when it is not", () => {
  assert.equal(packageVersion, versionOf(path.join(repoRoot, ".claude-plugin", "plugin.json")));
});

for (const bin of ["aiview", "swarm", "swarmstorm"]) {
  test(`${bin} --version prints the package version`, () => {
    const run = spawnSync(process.execPath, [path.join(packageRoot, "bin", `${bin}.mjs`), "--version"], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout.trim(), packageVersion);
  });
}

test("swarmstorm --help lists the tools dist/tools.json holds", () => {
  const tools = JSON.parse(fs.readFileSync(path.join(packageRoot, "dist", "tools.json"), "utf8"));
  const run = spawnSync(process.execPath, [path.join(packageRoot, "bin", "swarmstorm.mjs"), "--help"], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  for (const name of Object.keys(tools)) assert.match(run.stdout, new RegExp(`^  ${name} `, "m"));
});

test("swarm and aiview run the plugin's bundles from dist/", () => {
  const swarm = spawnSync(process.execPath, [path.join(packageRoot, "bin", "swarm.mjs"), "--help"], { encoding: "utf8" });
  assert.equal(swarm.status, 0, swarm.stderr);
  const aiview = spawnSync(process.execPath, [path.join(packageRoot, "bin", "aiview.mjs"), "--help"], { encoding: "utf8" });
  assert.match(aiview.stderr, /^usage: aiview <verb>/);
});

test("every swarmstorm@<version> the skills pin is the package's: run node scripts/sync-version.mjs when one is not", () => {
  const skills = path.join(repoRoot, "skills");
  const stale = fs
    .readdirSync(skills, { recursive: true })
    .filter((file) => file.endsWith(".md"))
    .flatMap((file) => [...fs.readFileSync(path.join(skills, file), "utf8").matchAll(/\bswarmstorm@(\d+\.\d+\.\d+(?:-[\w.]+)?)/g)].filter((m) => m[1] !== packageVersion).map((m) => `${file}: ${m[0]}`));
  assert.deepEqual(stale, []);
});

test("swarmstorm swarm and swarmstorm aiview pass through to the companions", () => {
  const swarmstorm = path.join(packageRoot, "bin", "swarmstorm.mjs");
  assert.equal(spawnSync(process.execPath, [swarmstorm, "swarm", "--help"], { encoding: "utf8" }).status, 0);
  assert.match(spawnSync(process.execPath, [swarmstorm, "aiview", "--help"], { encoding: "utf8" }).stderr, /^usage: aiview <verb>/);
});
