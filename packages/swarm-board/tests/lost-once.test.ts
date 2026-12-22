// A member working with no link of its own: each wait it holds shows it alive for a while. The orchestrator hears once
// that it has no link, never again at each wait; a link that comes up, then drops, is told as any other.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openBoard, type Board, type Presence } from "../src/board/board.ts";
import type { Participant } from "../src/contract/board.ts";
import { tick2 } from "./fixtures/tick2.ts";

const REPO = "/repos/lost-once/.git";
const MIN = 60_000;
let dir: string;
let board: Board;
let run: number;
let a: Participant;
let clock: number;
beforeEach(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-lost-once-"));
  board = await openBoard(path.join(dir, "swarm.sqlite"));
  run = board.openRun({ repo: REPO, kind: "task", group: "g", title: "g", seats: [{ id: "a", blockers: [] }] }).id;
  a = board.join({ run, seat: "a", doing: "x", files: [] }).member;
  board.phase(board.participant("g/orchestrator")!, "p1", "go");
  clock = Date.now() + 2 * MIN;
});
afterEach(() => {
  board.close();
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

const none: Presence = (m) => (m === "a" ? { connected: false, lostAt: null } : { connected: true, lostAt: null });
const linked: Presence = () => ({ connected: true, lostAt: null });
/** Ticks at the clock with `presence`, long enough for an alarm to open or close, then moves it on. */
const pass = (presence: Presence): void => {
  tick2(board, run, new Date(clock), presence);
  clock += 2 * MIN;
};
const waiting = async (presence: Presence): Promise<void> => {
  const stop = new AbortController();
  const held = board.wait(a, { timeoutMs: 60_000, mentionsOnly: true, signal: stop.signal });
  pass(presence);
  stop.abort();
  await held.catch(() => {});
};
const told = (): string[] =>
  board.snapshot(REPO).events.filter((e) => e.event === "lost" || (e.event === "composition" && / (lost|back)$/.test(e.body))).map((e) => e.body.replace(/ [A-Z][a-z]+ [A-Z][a-z]+ /, " "));

test("a member with no link that waits again and again is told lost once; its state still follows", async () => {
  pass(none);
  assert.deepEqual(told(), ["lost g/a: no link since its join", "- a lost"]);
  for (let i = 0; i < 3; i++) {
    await waiting(none);
    pass(none);
  }
  assert.deepEqual(told(), ["lost g/a: no link since its join", "- a lost"]);
  assert.equal(board.memberStates(run, new Date(clock)).find((s) => s.member === "a")?.badge?.name, "lost");
});

test("its link comes up: back; the link drops: lost, told again; the same drop only once", async () => {
  pass(none);
  pass(linked);
  const droppedAt = clock - MIN;
  const dropped: Presence = (m) => (m === "a" ? { connected: false, lostAt: droppedAt } : linked(m));
  clock += MIN;
  pass(dropped);
  await waiting(dropped);
  pass(dropped);
  assert.deepEqual(told(), ["lost g/a: no link since its join", "- a lost", "+ a back", "lost g/a: its link was lost", "- a lost"]);
});
