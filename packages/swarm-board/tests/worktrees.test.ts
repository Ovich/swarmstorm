// The board owns a code run's worktrees: join makes one per seat at <repo's git common dir>/swarm/worktrees/<run>/<seat>, on swarm/<run>-<group>/<seat>
// from the run's base; end, close and `worktree prune` remove it once clean and merged, the branch kept.
// A talk-only kind gets none. One real repository, the CLI spawned on a temporary data home.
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
const joinOnly = (run: string, group: string, seat: string) => ok("join", "--run", run, "--seat", seat, "--doing", "x", "--as", `${group}/${seat}`);
/** A join: the board makes the seat's worktree at it (spec §7). */
const join = joinOnly;
/** A commit in the worker's worktree, merged into main by a fast-forward. */
const commitAndMerge = (dir: string, file: string, branch: string): string => {
  fs.writeFileSync(path.join(dir, file), "x\n");
  git(dir, "add", ".");
  git(dir, "commit", "-q", "-m", file);
  git(repo, "merge", "-q", "--ff-only", branch);
  return git(dir, "rev-parse", "HEAD");
};

test("join on a code run makes the seat's worktree under the repository's git dir, from the run's base; a re-join reuses it; a talk-only kind gets none", () => {
  const run = open("task", "g", ["w1"]);
  const out = joinOnly(run, "g", "w1");
  const dir = wt(run, "w1");
  // spec §7: the join makes it
  assert.ok(fs.existsSync(path.join(dir, "a.txt")));
  assert.equal(git(dir, "rev-parse", "--abbrev-ref", "HEAD"), `swarm/${run}-g/w1`);
  const shown = wt(run, "w1").split(path.sep).join("/");
  assert.ok(out.includes(`your worktree: ${shown} (branch swarm/${run}-g/w1 from main). Work there by absolute paths and git -C ${shown}, never cd`), out);
  assert.match(joinOnly(run, "g", "w1"), /from main, reused\)/);
  // the member is known by --as, and by a call from inside its worktree
  const roster = JSON.parse(spawnSync(process.execPath, [CLI, "roster", "--as", "g/w1", "--json"], { cwd: dir, encoding: "utf8", env: env() }).stdout).roster;
  assert.ok(roster.some((m: { name: string }) => m.name === "g/w1"));
  const talk = open("brainstorm", "idea", ["skeptic"]);
  joinOnly(talk, "idea", "skeptic");
  assert.equal(fs.existsSync(wt(talk, "skeptic")), false);
});

test("merged keeps the worktree for the seat's next task", () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  const sha = commitAndMerge(wt(run, "w1"), "b.txt", `swarm/${run}-g/w1`);
  git(repo, "branch", "-f", "trunk", "main");
  ok("merge-lock", "--lock-only", "--onto", "trunk", "--as", "g/w1");
  const out = ok("merged", sha, "--report", "-", "--as", "g/w1");
  assert.doesNotMatch(out, /removed/);
  assert.ok(fs.existsSync(wt(run, "w1")));
  assert.ok(hasBranch(`swarm/${run}-g/w1`));
});

test("end refuses while the worktree holds work not merged, naming it and the merge; once merged, end removes it", () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  ok("wait", "--mentions", "--timeout", "200", "--as", "g/w1");
  const dir = wt(run, "w1");
  fs.writeFileSync(path.join(dir, "c.txt"), "c\n");
  git(dir, "add", ".");
  git(dir, "commit", "-q", "-m", "c");
  // V-40: the orchestrator ending a live seat reads its own answer: the branch, who merges it, or the close
  const refused = swarm("end", "--seat", "w1", "--as", "g/orchestrator");
  assert.equal(refused.status, 1);
  assert.ok(refused.stderr.includes(`end --seat: g/w1 is not ended: branch swarm/${run}-g/w1 has 1 commit not merged into main. Its member merges it first (tell it on the thread), or the run's close keeps the branch: `), refused.stderr);
  assert.match(refused.stderr, new RegExp(`close --run ${run} --as g/orchestrator$`, "m"));
  assert.doesNotMatch(refused.stderr, /--as g\/w1/);
  git(repo, "merge", "-q", "--ff-only", `swarm/${run}-g/w1`);
  assert.match(ok("end", "--seat", "w1", "--as", "g/orchestrator"), /worktree .*w1 removed \(branch kept\)/);
  assert.equal(fs.existsSync(dir), false);
  assert.ok(hasBranch(`swarm/${run}-g/w1`));
});

test("close removes the run's clean merged worktrees and names those it kept; worktree prune sweeps them once clean, an open run's left", () => {
  const run = open("task", "g", ["w1", "w2"]);
  join(run, "g", "w1");
  join(run, "g", "w2");
  fs.writeFileSync(path.join(wt(run, "w2"), "dirty.txt"), "d\n");
  const other = open("plan", "p", ["S1"]);
  join(other, "p", "S1");
  const closed = ok("close", "--run", run, "--confirm", "--as", "g/orchestrator");
  assert.match(closed, /1 worktree removed/);
  assert.match(closed, /kept .*w2 \(g\/w2\): 1 uncommitted change; .*worktree prune/);
  assert.equal(fs.existsSync(wt(run, "w1")), false);
  fs.rmSync(path.join(wt(run, "w2"), "dirty.txt"));
  const pruned = ok("worktree", "prune");
  assert.match(pruned, /^1 worktree removed/);
  assert.match(pruned, /kept .*S1: run \d+ is open/);
  assert.equal(fs.existsSync(wt(run, "w2")), false);
  assert.ok(fs.existsSync(wt(other, "S1")));
  assert.match(ok("--help", "code"), /worktree prune/);
});

test("a worktree git let go of, its folder left behind: an empty one is gone and never named as kept; one with files is kept, said why", () => {
  const run = open("task", "g", ["w1", "w2"]);
  join(run, "g", "w1");
  join(run, "g", "w2");
  // what `git worktree remove` leaves on Windows while a live process is in the folder
  for (const seat of ["w1", "w2"]) {
    git(repo, "worktree", "remove", wt(run, seat));
    fs.mkdirSync(path.join(wt(run, seat), "src"), { recursive: true });
  }
  fs.writeFileSync(path.join(wt(run, "w2"), "src", "left.txt"), "x\n");
  const closed = ok("close", "--run", run, "--confirm", "--as", "g/orchestrator");
  assert.doesNotMatch(closed, /git status failed|w1 \(/);
  assert.equal(fs.existsSync(wt(run, "w1")), false);
  assert.match(closed, /kept .*w2 \(g\/w2\): git no longer has a worktree there, and files are left in the folder/);
  assert.ok(fs.existsSync(path.join(wt(run, "w2"), "src", "left.txt")));
});

test("two runs whose group and seat join to the same text get their own folders and branches", () => {
  const one = open("task", "a-b", ["c"]);
  const two = open("task", "a", ["b-c"]);
  join(one, "a-b", "c");
  fs.writeFileSync(path.join(wt(one, "c"), "dirty.txt"), "d\n");
  join(two, "a", "b-c");
  assert.notEqual(wt(one, "c"), wt(two, "b-c"));
  assert.equal(fs.existsSync(path.join(wt(two, "b-c"), "dirty.txt")), false);
  assert.equal(git(wt(one, "c"), "rev-parse", "--abbrev-ref", "HEAD"), `swarm/${one}-a-b/c`);
  assert.equal(git(wt(two, "b-c"), "rev-parse", "--abbrev-ref", "HEAD"), `swarm/${two}-a/b-c`);
});

test("end with uncommitted work says to commit it, then merge it", () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  ok("wait", "--mentions", "--timeout", "200", "--as", "g/w1");
  fs.writeFileSync(path.join(wt(run, "w1"), "c.txt"), "c\n");
  const refused = swarm("end", "--seat", "w1", "--as", "g/orchestrator");
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /g\/w1 is not ended: branch swarm\/\d+-g\/w1 has 1 uncommitted change\. Its member merges it first/);
});

test("end stops only the link whose pid this data home recorded; a process with the same command line survives", async () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  ok("wait", "--mentions", "--timeout", "200", "--as", "g/w1");
  const idle = ["-e", "setInterval(() => {}, 1000)", "link", "--run", run, "--as", "g/w1"];
  const link = spawn(process.execPath, idle, { stdio: "ignore" });
  const decoy = spawn(process.execPath, idle, { stdio: "ignore" });
  try {
    fs.mkdirSync(path.join(home, "links"), { recursive: true });
    fs.writeFileSync(path.join(home, "links", `${run}-g_w1.pid`), String(link.pid));
    const linkGone = new Promise((r) => link.once("exit", r));
    assert.match(ok("end", "--seat", "w1", "--as", "g/orchestrator"), /removed \(branch kept\)/);
    await linkGone;
    assert.equal(decoy.exitCode, null);
    assert.doesNotThrow(() => process.kill(decoy.pid!, 0));
    assert.equal(fs.existsSync(path.join(home, "links", `${run}-g_w1.pid`)), false);
  } finally {
    link.kill();
    decoy.kill();
  }
});

/** A commit in the worker's worktree, not merged. */
const commitOnly = (dir: string, file: string): void => {
  fs.writeFileSync(path.join(dir, file), "x\n");
  git(dir, "add", ".");
  git(dir, "commit", "-q", "-m", file);
};

test("golden V-7 (D63): done with commits not merged is accepted, naming the branch, the count and the merge step; the orchestrator's done line carries unmerged <branch>; close names the branch", () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  ok("phase", "--confirm", "build", "go", "--as", "g/orchestrator");
  commitOnly(wt(run, "w1"), "c.txt");
  const done = ok("done", "build", "--as", "g/w1");
  // V-27: the branch said once, the command last
  assert.ok(done.includes(`branch swarm/${run}-g/w1 has 1 commit not merged into main: merge it: `), done);
  assert.doesNotMatch(done, /holds work not merged \(branch/);
  assert.match(done, /merge-lock --onto main --as g\/w1/);
  // the done line is on the run's thread (stored), the orchestrator told once all are done
  const db = openRawStore(path.join(home, "swarm.sqlite"), { readOnly: true });
  const thread = (db.prepare("SELECT body FROM messages WHERE event = 'done'").all() as { body: string }[]).map((m) => m.body).join(" ");
  db.close();
  assert.ok(thread.includes(`done build (1/1); unmerged swarm/${run}-g/w1`), thread);
  const closed = ok("close", "--run", run, "--confirm", "--as", "g/orchestrator");
  assert.ok(closed.includes(`(g/w1): branch swarm/${run}-g/w1 has 1 commit not merged into main`), closed);
});

test("work merged through a train counts as merged: done is clean, the seat ends, and new work is pointed at the train, never past it", () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  git(repo, "branch", "train");
  ok("phase", "build", "go", "--as", "g/orchestrator");
  commitOnly(wt(run, "w1"), "c.txt");
  ok("merge-lock", "--onto", "train", "--as", "g/w1");
  assert.doesNotMatch(ok("done", "build", "--as", "g/w1"), /not merged/);
  commitOnly(wt(run, "w1"), "d.txt");
  ok("phase", "build-2", "go on", "--as", "g/orchestrator");
  const more = ok("done", "build-2", "--as", "g/w1");
  assert.match(more, /has 1 commit not merged into train/);
  assert.match(more, /merge-lock --onto train --as g\/w1/);
  assert.equal(swarm("end", "--seat", "w1", "--as", "g/orchestrator").status, 1);
  git(wt(run, "w1"), "push", "-q", ".", "HEAD:train");
  assert.match(ok("end", "--seat", "w1", "--as", "g/orchestrator"), /removed \(branch kept\)/);
  assert.ok(hasBranch(`swarm/${run}-g/w1`));
});

// the lost half of V-2 (accepted, branch kept) needs a link down LOST_MS (60 s, no override): not reachable from here
test("golden V-2 (D59): the orchestrator ending a live member's seat with work not merged is refused", () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  ok("wait", "--mentions", "--timeout", "200", "--as", "g/w1");
  commitOnly(wt(run, "w1"), "c.txt");
  assert.equal(swarm("end", "--seat", "w1", "--as", "g/orchestrator").status, 1);
  assert.ok(hasBranch(`swarm/${run}-g/w1`));
});

test("golden V-2 (D59): a member re-joining a seat whose branch holds work not merged, without the merge lock, is told so, its branch and how to take it", () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  commitOnly(wt(run, "w1"), "c.txt");
  const out = joinOnly(run, "g", "w1");
  assert.ok(out.includes(`you do not hold the merge lock; branch swarm/${run}-g/w1 has 1 commit not merged into main: take the lock again to merge it: `), out);
  assert.match(out, /merge-lock --onto main --as g\/w1/);
});

test("golden V-36 (D71): a pause while a member holds the merge lock names it; its paused line says to finish that merge, then stop; its merged lands in the pause", () => {
  const run = open("task", "g", ["w1", "w2"]);
  join(run, "g", "w1");
  join(run, "g", "w2");
  const sha = commitAndMerge(wt(run, "w1"), "b.txt", `swarm/${run}-g/w1`);
  git(repo, "branch", "-f", "trunk", "main");
  ok("merge-lock", "--lock-only", "--onto", "trunk", "--as", "g/w1");
  const paused = ok("pause", "rebasing", "--as", "g/orchestrator");
  assert.ok(paused.includes("g/w1 holds the merge lock: it finishes that merge, then stops; its merged still lands in the pause"), paused);
  const holder = ok("wait", "--mentions", "--timeout", "200", "--as", "g/w1");
  assert.ok(holder.includes(`run ${run} is paused: rebasing. You hold the merge lock: finish that merge (rebase, quick check, fast-forward, merged), start nothing else, then wait in the foreground for the resume: `), holder);
  // the pause event stays the board's fact; the holder's step under it is never the stop
  assert.doesNotMatch(holder, /land nothing/);
  assert.match(ok("wait", "--mentions", "--timeout", "200", "--as", "g/w2"), /land nothing/);
  assert.match(ok("merged", sha, "--report", "-", "--as", "g/w1"), /lock released/);
});

test("golden V-45: close while a member holds the merge lock names it: its merge did not land", () => {
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  commitAndMerge(wt(run, "w1"), "b.txt", `swarm/${run}-g/w1`);
  git(repo, "branch", "-f", "trunk", "main");
  ok("merge-lock", "--lock-only", "--onto", "trunk", "--as", "g/w1");
  const closed = ok("close", "--run", run, "--confirm", "--as", "g/orchestrator");
  assert.ok(closed.includes("g/w1 held the merge lock: its merge did not land; the lock is released, its branch keeps the work"), closed);
});

test("golden V-50 (D63): a run opened on no branch names its base as a commit, and says so; a branch is named by its name", () => {
  git(repo, "checkout", "-q", "--detach");
  const base = git(repo, "rev-parse", "HEAD");
  const run = open("task", "g", ["w1"]);
  join(run, "g", "w1");
  fs.writeFileSync(path.join(wt(run, "w1"), "c.txt"), "c\n");
  git(wt(run, "w1"), "add", ".");
  git(wt(run, "w1"), "commit", "-q", "-m", "c");
  const closed = ok("close", "--run", run, "--confirm", "--as", "g/orchestrator");
  assert.ok(closed.includes(`has 1 commit not merged into commit ${base.slice(0, 8)} (the run's base; it was opened on no branch)`), closed);
});

test("the server's archive of a code run idle a day loses no work: the clean merged worktree goes, a dirty or unmerged one stays, every branch kept; reopen and join make it again", async () => {
  const run = open("task", "g", ["w1", "w2", "w3"]);
  for (const seat of ["w1", "w2", "w3"]) join(run, "g", seat);
  fs.writeFileSync(path.join(wt(run, "w2"), "dirty.txt"), "d\n");
  fs.writeFileSync(path.join(wt(run, "w3"), "work.txt"), "w\n");
  git(wt(run, "w3"), "add", ".");
  git(wt(run, "w3"), "commit", "-q", "-m", "not merged");
  // every sign of the run's activity two days back; a server starting sweeps at its first tick
  const db = openRawStore(path.join(home, "swarm.sqlite"));
  const old = new Date(Date.now() - 2 * 86400000).toISOString();
  db.prepare("UPDATE runs SET opened_at = ? WHERE id = ?").run(old, Number(run));
  db.prepare("UPDATE participants SET joined_at = ?, last_call = NULL WHERE run = ?").run(old, Number(run));
  db.prepare("UPDATE messages SET at = ? WHERE author IN (SELECT id FROM participants WHERE run = ?)").run(old, Number(run));
  db.close();
  stopServerOf(home);
  ok("status");
  await new Promise((res) => setTimeout(res, 3000));
  assert.match(ok("status"), /no open run/);
  assert.equal(fs.existsSync(wt(run, "w1")), false);
  assert.ok(fs.existsSync(path.join(wt(run, "w2"), "dirty.txt")));
  assert.ok(fs.existsSync(path.join(wt(run, "w3"), "work.txt")));
  for (const seat of ["w1", "w2", "w3"]) assert.ok(hasBranch(`swarm/${run}-g/${seat}`), seat);
  ok("reopen", "--run", run, "--as", "g/orchestrator");
  join(run, "g", "w1");
  assert.ok(fs.existsSync(wt(run, "w1")));
});
