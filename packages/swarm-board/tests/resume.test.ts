// `resume` with no message takes a run back up from what the board kept. The run here is cut off as a machine's restart
// cuts one: its agents gone, the server stopped, a commit left in a worktree. The CLI spawned on a temporary data home.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stopServerOf } from "./fixtures/server.ts";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "cli", "index.ts");
const LOST_MS = 4_000;
let home: string;
let repo: string;
const env = () => ({ ...process.env, SWARM_ROOT: home, SWARMSTORM_HOME: home, SWARM_LOST_MS: String(LOST_MS) });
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
const ORCHESTRATOR = "g/orchestrator";
const giveTask = (seat: string): string => String((JSON.parse(ok("post", "--task", `@${seat} write b.txt`, "--as", ORCHESTRATOR, "--json")) as { seq: number }).seq);
const lineOf = (out: string, seat: string): string => out.split("\n").find((l) => l.startsWith(`${seat} `)) ?? "";

beforeEach(() => {
  home = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-resume-"));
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

/** A code run: w1 owes a task given before its link dropped and holds a commit not merged, w2 owes nothing, w3 never
 *  joined. Then every process gone. */
const cutOff = (): { run: string; task: string } => {
  const file = path.join(home, "seats.json");
  fs.writeFileSync(file, JSON.stringify(["w1", "w2", "w3"].map((id) => ({ id, blockers: [] }))));
  const run = ok("open", "--kind", "task", "--group", "g", "--title", "T", "--seats", file).split("\n")[0].trim();
  const task = giveTask("w1");
  for (const seat of ["w1", "w2"]) ok("join", "--run", run, "--seat", seat, "--doing", "x", "--as", `g/${seat}`);
  const wt = path.join(repo, ".git", "swarm", "worktrees", run, "w1");
  fs.writeFileSync(path.join(wt, "b.txt"), "b\n");
  git(wt, "add", ".");
  git(wt, "commit", "-q", "-m", "b");
  stopServerOf(home);
  return { run, task };
};

test("a run cut off by a restart: one resume names each seat's state, its task and its work not merged, and changes nothing", () => {
  const { run, task } = cutOff();
  // the very first call after the restart: the server is seconds old, and nobody reads lost yet
  const out = ok("resume", "--as", ORCHESTRATOR);
  assert.match(out, new RegExp(`^run ${run} taken back up`), out);
  const w1 = lineOf(out, "w1");
  assert.match(w1, /^w1 is lost: launch a fresh one in the seat/, out);
  assert.match(w1, new RegExp(`its task is still owed, never post it again: have it read it \\(.* read ${task}\\)`), out);
  assert.ok(w1.includes(`branch swarm/${run}-g/w1 has 1 commit not merged into main: have it check that work against the task and finish it, never redo it`), out);
  assert.match(lineOf(out, "w2"), /^w2 is away, owing nothing: post its next task/, out);
  assert.equal(lineOf(out, "w3"), "", "a seat nobody held, with no work in it, is only in the join line");
  assert.match(out, new RegExp(`<seat> one of w1, w2, w3: .* join --run ${run} --seat <seat>`), out);
  assert.match(out, /wait --mentions --as g\/orchestrator/, out);

  // the fresh agent joins the seat: the same worktree, the task still owed
  const joined = ok("join", "--run", run, "--seat", "w1", "--doing", "back", "--as", "g/w1");
  assert.match(joined, /from main, reused\)/);
  assert.ok(joined.includes(`branch swarm/${run}-g/w1 has 1 commit not merged into main`), joined);
  const { roster } = JSON.parse(ok("roster", "--json")) as { roster: { name: string; task: number | null }[] };
  assert.equal(String(roster.find((m) => m.name === "g/w1")?.task), task);
});

test("a task given to a seat whose agent was already gone is owed all the same, the seat reading away", async () => {
  cutOff();
  ok("status");
  await new Promise((resolve) => setTimeout(resolve, LOST_MS + 2_000));
  const task = giveTask("w2");
  const out = ok("resume", "--as", ORCHESTRATOR);
  assert.match(lineOf(out, "w2"), new RegExp(`^w2 is away with work left: resume its agent, or launch a fresh one .* read ${task}\\)$`), out);
});

test("a paused run is taken back up still paused; only a message lifts the pause", () => {
  const { run } = cutOff();
  ok("pause", "--person", "which colour?", "--as", ORCHESTRATOR);
  const out = ok("resume", "--as", ORCHESTRATOR);
  assert.match(out, new RegExp(`run ${run} is PAUSED: waiting on the person: which colour\\?`), out);
  assert.match(ok("status"), /paused · on you: which colour\?/);
  assert.match(ok("resume", "blue", "--as", ORCHESTRATOR), new RegExp(`run ${run} resumed`));
  assert.doesNotMatch(ok("status"), /paused/);
});

test("a run still alive: its running seat is left alone, and a second session is told the orchestrator's link is up", () => {
  const file = path.join(home, "live.json");
  fs.writeFileSync(file, JSON.stringify([{ id: "w1", blockers: [] }]));
  const run = ok("open", "--kind", "task", "--group", "g", "--title", "T", "--seats", file).split("\n")[0].trim();
  ok("join", "--run", run, "--seat", "w1", "--doing", "x", "--as", "g/w1");
  // outside a harness session a member's verb starts its link
  ok("doing", "--as", "g/w1", "working");
  ok("post", "--as", ORCHESTRATOR, "hello");
  const out = ok("resume", "--as", ORCHESTRATOR);
  assert.match(out, /^w1 is running: leave it$/m, out);
  assert.match(out, /the orchestrator's link is up: if it is not yours, another session holds this run/, out);
  assert.doesNotMatch(out, /join --run|start your link now/, out);
});

test("resume is the run's orchestrator's alone, and a message on a run not paused is still refused", () => {
  const { run } = cutOff();
  const worker = swarm("resume", "--as", "g/w1");
  assert.notEqual(worker.status, 0);
  assert.match(worker.stderr, new RegExp(`only the orchestrator of run ${run} may resume it, and g/w1 is not`));
  const message = swarm("resume", "go on", "--as", ORCHESTRATOR);
  assert.notEqual(message.status, 0);
  assert.match(message.stderr, /is not paused/);
});
