// `swarmstorm install` end to end, on the built package and a data home of its own: what commands look like before,
// after and once removed, that the launcher finds its home by itself, and what a newer or older release does to it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

const PACKAGE = path.resolve(import.meta.dirname, "..");
const VERSION = JSON.parse(fs.readFileSync(path.join(PACKAGE, "package.json"), "utf8")).version;
const [major, minor, patch] = VERSION.split(".").map(Number);
let root;
before(() => (root = fs.mkdtempSync(path.join(os.tmpdir(), "swarmstorm install-")))); // a space in the path, as a user's name may have
after(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));

const homeOf = (name) => path.join(root, name);
const launcherOf = (home) => path.join(home, "cli", "swarmstorm.mjs");
const nodeForm = (home) => `node "${launcherOf(home).split("\\").join("/")}"`;
const run = (entry, home, ...args) => {
  const env = { ...process.env };
  for (const k of ["SWARMSTORM_NPX", "SWARMSTORM_HOME", "SWARMSTORM_PRINT_HOME", "CHARRETTE_HOME"]) delete env[k];
  if (home) env.SWARMSTORM_HOME = home;
  return spawnSync(process.execPath, [entry, ...args], { env, encoding: "utf8", cwd: root });
};
const viaNpx = (home, ...args) => run(path.join(PACKAGE, "bin", "swarmstorm.mjs"), home, ...args);
/** the package as another release of it */
function release(version) {
  const dir = path.join(root, `package-${version}`);
  for (const part of ["bin", "dist", "package.json"]) fs.cpSync(path.join(PACKAGE, part), path.join(dir, part), { recursive: true });
  const manifest = path.join(dir, "package.json");
  fs.writeFileSync(manifest, JSON.stringify({ ...JSON.parse(fs.readFileSync(manifest, "utf8")), version }));
  return path.join(dir, "bin", "swarmstorm.mjs");
}

test("not installed: commands are npx's, and nothing is written", () => {
  const home = homeOf("bare");
  assert.match(viaNpx(home, "swarm", "--help").stdout, new RegExp(`npx -y swarmstorm@${VERSION} swarm`));
  assert.equal(fs.existsSync(path.join(home, "cli")), false);
});

test("installed: the rules to add, then every command on the launcher, through npx or not; removed, npx again", () => {
  const home = homeOf("one");
  const said = viaNpx(home, "install");
  assert.equal(said.status, 0, said.stderr);
  assert.deepEqual(JSON.parse(said.stdout.trim().split("\n").at(-1)), { permissions: { allow: [`Bash(${nodeForm(home)} *)`, `PowerShell(${nodeForm(home)} *)`] } });
  for (const help of [viaNpx(home, "swarm", "--help"), run(launcherOf(home), null, "swarm", "--help")]) {
    assert.ok(help.stdout.includes(`${nodeForm(home)} swarm`), help.stdout.slice(0, 300) + help.stderr);
    assert.doesNotMatch(help.stdout, /npx -y|SWARMSTORM_HOME=/);
  }
  assert.match(run(launcherOf(home), null, "aiview", "status").stdout, /swarmstorm install-/, "the launcher's own data home");
  assert.equal(run(launcherOf(home), null, "--version").stdout.trim(), VERSION);
  assert.equal(viaNpx(home, "install", "--remove").status, 0);
  assert.match(viaNpx(home, "swarm", "--help").stdout, /npx -y swarmstorm@/);
});

test("a newer release of the major takes the installed one's place; an older one, or another major, never does", () => {
  const home = homeOf("two");
  viaNpx(home, "install");
  const version = () => run(launcherOf(home), null, "--version").stdout.trim();
  const next = `${major}.${minor}.${patch + 1}`;
  run(release(next), home, "swarm", "--help");
  assert.equal(version(), next);
  assert.ok(fs.existsSync(path.join(home, "cli", VERSION)), "the older one stays: a link may run from it");
  viaNpx(home, "swarm", "--help");
  viaNpx(home, "install");
  assert.equal(version(), next);
  run(release(`${major + 1}.0.0`), home, "swarm", "--help");
  assert.equal(version(), next);
  assert.deepEqual(fs.readdirSync(path.join(home, "cli")).sort(), [VERSION, next, "current", "swarmstorm.mjs"].sort(), "no half-written copy left");
});
