// A run idle a day is archived by the board on its own, nothing lost; its orchestrator takes it back up with `resume`; `reopen` is its earlier name.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { DatabaseSync } from "node:sqlite";
import { stopServerOf } from "./fixtures/server.ts";
import { openRawStore } from "./fixtures/raw-store.ts";
import { openBoard, type Board } from "../src/board/board.ts";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "cli", "index.ts");
const REPO = "/repos/one/.git";
const SEATS = [{ id: "w1", blockers: [] }];
const DAY = 24 * 60 * 60 * 1000;

let dir: string;
let file: string;
let repo: string;

const env = () => ({ ...process.env, SWARM_ROOT: dir, SWARMSTORM_HOME: dir, SWARM_NO_POLLER: "1" });
const cli = (...argv: string[]) => spawnSync(process.execPath, [CLI, ...argv], { cwd: repo, encoding: "utf8", env: env() });

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-archive-"));
  file = path.join(dir, "swarm.sqlite");
  repo = path.join(dir, "repo");
  fs.mkdirSync(repo);
  assert.equal(spawnSync("git", ["init", "-q"], { cwd: repo }).status, 0);
});

afterEach(() => {
  stopServerOf(dir);
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

const withRaw = <T>(fn: (raw: DatabaseSync) => T): T => {
  const raw = openRawStore(file);
  try {
    return fn(raw);
  } finally {
    raw.close();
  }
};
/** Every sign of activity of `run` dated `ms` ago: its open, its members' joins and calls, their posts. */
const idleFor = (run: number, ms: number): void =>
  withRaw((raw) => {
    const at = new Date(Date.now() - ms).toISOString();
    raw.prepare("UPDATE runs SET opened_at = ? WHERE id = ?").run(at, run);
    raw.prepare("UPDATE participants SET joined_at = ?, last_call = NULL WHERE run = ?").run(at, run);
    raw.prepare("UPDATE messages SET at = ? WHERE author IN (SELECT id FROM participants WHERE run = ?)").run(at, run);
  });
const withBoard = async (fn: (board: Board) => void | Promise<void>): Promise<void> => {
  const board = await openBoard(file);
  try {
    await fn(board);
  } finally {
    board.close();
  }
};
/** The bodies of the messages `run`'s members wrote, events included. */
const bodies = (run: number): string[] =>
  (withRaw((raw) => raw.prepare("SELECT m.body FROM messages m JOIN participants p ON p.id = m.author WHERE p.run = ? ORDER BY m.seq").all(run)) as { body: string }[]).map((m) => m.body);

// ── the board's archive ──────────────────────────────────────────────────────────────────

test("archiveIdle closes a run idle a day, its closed event saying so; a fresh run stays open", async () => {
  await withBoard((board) => {
    const old = board.openRun({ repo: REPO, group: "old", title: "old", seats: SEATS });
    const fresh = board.openRun({ repo: REPO, group: "fresh", title: "fresh", seats: SEATS });
    idleFor(old.id, 2 * DAY);
    assert.deepEqual(board.archiveIdle(), [old.id]);
    assert.deepEqual(board.runs().map((r) => r.id), [fresh.id]);
    assert.ok(bodies(old.id).includes(`run ${old.id} archived: no activity for 2 d`));
    // a second sweep finds nothing left
    assert.deepEqual(board.archiveIdle(), []);
  });
});

test("archiveIdle spares a run idle under a day, a paused run and the orchestrators board", async () => {
  await withBoard((board) => {
    const recent = board.openRun({ repo: REPO, group: "recent", title: "recent", seats: SEATS });
    const paused = board.openRun({ repo: REPO, group: "held", title: "held", seats: SEATS });
    const orchestrators = board.openRun({ repo: REPO, kind: "brainstorm", group: "orchestrators", title: "orchestrators", seats: [] });
    board.pause(board.participant("held/orchestrator", REPO)!, "the person decides", { person: true });
    idleFor(recent.id, DAY - 60_000);
    idleFor(paused.id, 3 * DAY);
    idleFor(orchestrators.id, 3 * DAY);
    assert.deepEqual(board.archiveIdle(), []);
    assert.equal(board.runs().length, 3);
  });
});

// ── reopen on the board ──────────────────────────────────────────────────────────────────

test("reopenRun takes an archived run back up: open, its orchestrator live, a reopened event; a seat rejoins as back", async () => {
  await withBoard((board) => {
    const run = board.openRun({ repo: REPO, group: "team", title: "team", seats: SEATS });
    board.join({ run: run.id, seat: "w1", doing: "working", files: [] });
    idleFor(run.id, 2 * DAY);
    board.archiveIdle();
    assert.equal(board.participant("team/w1", REPO)!.ended != null, true);
    const back = board.reopenRun(run.id);
    assert.equal(back.id, run.id);
    assert.ok(board.runs().some((r) => r.id === run.id));
    assert.ok(!board.participant("team/orchestrator", REPO)!.ended);
    assert.ok(bodies(run.id).includes(`run ${run.id} reopened`));
    // its activity is now: the next sweep leaves it
    assert.deepEqual(board.archiveIdle(), []);
    assert.equal(board.join({ run: run.id, seat: "w1", doing: "back", files: [] }).entry, "back");
  });
});

test("reopenRun refuses an open run, a group open again, and a run a later one of its group followed", async () => {
  await withBoard((board) => {
    const first = board.openRun({ repo: REPO, group: "team", title: "first", seats: SEATS });
    assert.throws(() => board.reopenRun(first.id), /is open/);
    board.closeRun(first.id);
    const second = board.openRun({ repo: REPO, group: "team", title: "second", seats: SEATS });
    assert.throws(() => board.reopenRun(first.id), new RegExp(`group team already has run ${second.id} open`));
    board.closeRun(second.id);
    assert.throws(() => board.reopenRun(first.id), new RegExp(`run ${second.id} of group team came after it`));
    assert.equal(board.reopenRun(second.id).id, second.id);
  });
});

test("reopenRun refuses a run past the retention", async () => {
  await withBoard((board) => {
    const run = board.openRun({ repo: REPO, group: "gone", title: "gone", seats: SEATS });
    board.closeRun(run.id);
    withRaw((raw) => raw.prepare("UPDATE runs SET closed_at = ? WHERE id = ?").run(new Date(Date.now() - 40 * DAY).toISOString(), run.id));
    board.prune();
    assert.throws(() => board.reopenRun(run.id), /past the retention/);
  });
});

// ── the CLI and the server ───────────────────────────────────────────────────────────────

const openRunCli = (group: string): number => {
  const seats = path.join(dir, `${group}.seats.json`);
  fs.writeFileSync(seats, JSON.stringify([{ id: "w1", blockers: [] }]));
  const r = cli("open", "--kind", "brainstorm", "--group", group, "--title", group, "--seats", seats);
  assert.equal(r.status, 0, r.stderr);
  return Number(r.stdout.split("\n")[0].trim());
};

test("the server archives a run idle a day on its own; resume, by its orchestrator alone, takes it back up", async () => {
  const run = openRunCli("team");
  idleFor(run, 2 * DAY);
  // a server starting sweeps at its first tick
  stopServerOf(dir);
  assert.equal(cli("status").status, 0);
  await new Promise((res) => setTimeout(res, 2500));
  assert.match(cli("status").stdout, /no open run/);

  openRunCli("other");
  const stranger = cli("reopen", "--run", String(run), "--as", "other/orchestrator");
  assert.notEqual(stranger.status, 0);
  assert.match(stranger.stderr + stranger.stdout, new RegExp(`only the orchestrator of run ${run} may resume it`));

  const r = cli("resume", "--as", "team/orchestrator");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`^run ${run} reopened`, "m"));
  assert.match(r.stdout, new RegExp(`join --run ${run} --seat <seat>`));
  assert.match(cli("status").stdout, new RegExp(`^run ${run} `, "m"));

  const again = cli("reopen", "--run", String(run), "--as", "team/orchestrator");
  // the earlier name, on a run open already: the same answer, nothing reopened twice
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, new RegExp(`^run ${run} taken back up`, "m"));
});

test("a closed run's orchestrator is told how to take it back up", () => {
  const run = openRunCli("solo");
  const first = cli("close", "--run", String(run), "--as", "solo/orchestrator");
  assert.notEqual(first.status, 0);
  assert.equal(cli("close", "--run", String(run), "--confirm", "--as", "solo/orchestrator").status, 0, "the confirming close");
  const r = cli("post", "--as", "solo/orchestrator", "still here?");
  assert.match(r.stdout + r.stderr, new RegExp(`run ${run} closed: if its work goes on, take it back up \\(.*resume --as solo/orchestrator\\)`));
});
