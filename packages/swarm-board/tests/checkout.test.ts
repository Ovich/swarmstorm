// `checkout`: a seat's check, its worktree detached at the commit it checks, made by the board in its own folder (a
// verifier, the orchestrator), removed by end and close. One real repository, the CLI spawned on a temporary data home.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stopServerOf } from "./fixtures/server.ts";
import { openRawStore } from "./fixtures/raw-store.ts";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "cli", "index.ts");
let home: string;
let repo: string;
const env = () => ({ ...process.env, SWARM_ROOT: home, SWARMSTORM_HOME: home, SWARM_NO_POLLER: "1" });
const swarm = (...argv: string[]) => spawnSync(process.execPath, [CLI, ...argv], { cwd: repo, encoding: "utf8", env: env() });
const ok = (...argv: string[]): string => {
  const r = swarm(...argv);
  assert.equal(r.status, 0, `${argv.join(" ")}: ${r.stderr}`);
  return r.stdout;
};
const git = (cwd: string, ...argv: string[]): string => {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...argv], { cwd, encoding: "utf8" });
  assert.equal(r.status, 0, `git ${argv.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
};
const wt = (run: string, seat: string) => path.join(repo, ".git", "swarm", "worktrees", run, seat);
const hasBranch = (b: string) => spawnSync("git", ["rev-parse", "--verify", "-q", `refs/heads/${b}`], { cwd: repo }).status === 0;

beforeEach(() => {
  home = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-wt-"));
  repo = path.join(home, "repo");
  fs.mkdirSync(repo);
  git(repo, "init", "-q", "-b", "main");
  fs.writeFileSync(path.join(repo, "a.txt"), "a\n");
  git(repo, "add", ".");
  git(repo, "commit", "-q", "-m", "root");
});
afterEach(() => {
  stopServerOf(home);
  fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

const open = (kind: string, group: string, seats: string[]): string => {
  const file = path.join(home, `${group}.json`);
  fs.writeFileSync(file, JSON.stringify(seats.map((id) => ({ id, blockers: [] }))));
  return ok("open", "--kind", kind, "--group", group, "--title", group, "--seats", file).split("\n")[0].trim();
};

// A check (`checkout`): any seat of a code run, a verifier's included, gets its own worktree detached at the commit it
// checks, in the board's folder, never beside the repository; it holds no work, so end and close remove it whatever it holds.
const openWith = (group: string, seats: { id: string; role?: string }[]): string => {
  const file = path.join(home, `${group}.json`);
  fs.writeFileSync(file, JSON.stringify(seats.map((s) => ({ ...s, blockers: [] }))));
  return ok("open", "--kind", "task", "--group", group, "--title", group, "--seats", file).split("\n")[0].trim();
};
const join = (run: string, group: string, seat: string) => ok("join", "--run", run, "--seat", seat, "--doing", "x", "--as", `${group}/${seat}`);
const head = (dir: string) => git(dir, "rev-parse", "HEAD");

test("checkout gives a verifier its check under the repository's git dir, detached at the commit; a second checkout moves it; the orchestrator's end of the seat removes it, untracked files and all", () => {
  const run = openWith("g", [{ id: "w1" }, { id: "v1", role: "verifier" }]);
  join(run, "g", "v1");
  const dir = wt(run, "v1");
  assert.equal(fs.existsSync(dir), false, "a verifier's join makes no worktree");
  const first = head(repo);
  const out = ok("checkout", "main", "--as", "g/v1");
  assert.match(out, /made your check: .*\/swarm\/worktrees\/\d+\/v1 at [0-9a-f]{8}, detached/);
  assert.equal(head(dir), first);
  assert.equal(spawnSync("git", ["symbolic-ref", "-q", "HEAD"], { cwd: dir }).status, 1, "detached");
  // a later commit: the same folder moved there, what the walk left in it gone
  fs.writeFileSync(path.join(dir, "a.txt"), "edited by a walk\n");
  fs.writeFileSync(path.join(repo, "b.txt"), "b\n");
  git(repo, "add", ".");
  git(repo, "commit", "-q", "-m", "b");
  assert.match(ok("checkout", "main", "--as", "g/v1"), /moved your check/);
  assert.equal(head(dir), head(repo));
  assert.equal(fs.readFileSync(path.join(dir, "a.txt"), "utf8").replace(/\r\n/g, "\n"), "a\n", "what the walk left is gone");
  fs.writeFileSync(path.join(dir, "walk.log"), "untracked\n");
  assert.match(ok("end", "--seat", "v1", "--as", "g/orchestrator"), /check .*v1 removed/);
  assert.equal(fs.existsSync(dir), false);
});

test("the run's close removes every check, the orchestrator's included; a builder's worktree is never a check", () => {
  const run = openWith("g", [{ id: "w1" }, { id: "v1", role: "verifier" }]);
  join(run, "g", "w1");
  join(run, "g", "v1");
  ok("checkout", "main", "--as", "g/v1");
  ok("checkout", "main", "--as", "g/orchestrator");
  fs.writeFileSync(path.join(wt(run, "v1"), "walk.log"), "untracked\n");
  // the builder's folder holds its branch: refused, its work kept
  const refused = swarm("checkout", "main", "--as", "g/w1");
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /holds branch swarm\/\d+-g\/w1: a builder's worktree, never a check/);
  ok("close", "--run", run, "--confirm", "--as", "g/orchestrator");
  assert.equal(fs.existsSync(wt(run, "v1")), false);
  assert.equal(fs.existsSync(wt(run, "orchestrator")), false);
});

test("checkout of a commit the repository lacks is refused, nothing made; a talk-only run has no checkout", () => {
  const run = openWith("g", [{ id: "v1", role: "verifier" }]);
  join(run, "g", "v1");
  const r = swarm("checkout", "no-such-branch", "--as", "g/v1");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no-such-branch is no commit of this repository/);
  assert.equal(fs.existsSync(wt(run, "v1")), false);
  const file = path.join(home, "idea.json");
  fs.writeFileSync(file, JSON.stringify([{ id: "skeptic", blockers: [] }]));
  const talk = ok("open", "--kind", "brainstorm", "--group", "idea", "--title", "idea", "--seats", file).split("\n")[0].trim();
  join(talk, "idea", "skeptic");
  assert.equal(swarm("checkout", "main", "--as", "idea/skeptic").status, 1);
});
