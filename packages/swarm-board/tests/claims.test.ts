// A claim is a path its member's worktree changes now, as its link last read it: made when the path enters the changes,
// gone when it leaves them, at its merge and at the member's end; a phase changes nothing. An overlap is posted once per
// pair and path for as long as someone changes the path, and is a new one once nobody did in between. Who merged a file is
// read from the merged events, never from a claim kept past its work.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openBoard, type Board } from "../src/board/board.ts";
import { codeEventStep } from "../src/cli/answer/code.ts";
import { codeVerbs } from "../src/packs/code/calls.ts";

const REPO = "/repos/claims/.git";
const SHA = "a1b2c3d4e5f60718293a4b5c6d7e8f9012345678";
const sha = (c: string): string => c.repeat(40);
let dir: string;
let board: Board;

beforeEach(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-claims-"));
  board = await openBoard(path.join(dir, "swarm.sqlite"));
});
afterEach(() => {
  board.close();
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

const seated = () => {
  const run = board.openRun({ repo: REPO, kind: "task", group: "g", title: "T", seats: ["w1", "w2", "w3"].map((id) => ({ id, blockers: [] })) });
  const [w1, w2, w3] = ["w1", "w2", "w3"].map((seat) => board.join({ run: run.id, seat, doing: "x", files: [] }).member);
  return { run, w1, w2, w3, orchestrator: board.participant("g/orchestrator")!, code: codeVerbs(board) };
};
const fileOf = (rel: string) => board.snapshot(REPO).files.find((f) => f.path === rel);
const overlaps = () => board.snapshot(REPO).events.filter((e) => e.event === "flag");
const lastMerged = () => board.snapshot(REPO).events.filter((e) => e.event === "merged").at(-1)!;

test("a claim is what the worktree changes now: released when the path leaves the changes, at its merge, at the end; a phase changes nothing", () => {
  const { w1, w2, orchestrator, code } = seated();
  code.changes(w1, ["src/a.ts", "src/b.ts", "src/c.ts"]);
  code.changes(w1, ["src/a.ts", "src/c.ts"]);
  assert.deepEqual(board.heldBy(w1).sort(), ["src/a.ts", "src/c.ts"], "reverted: released");
  assert.equal(fileOf("src/b.ts"), undefined);
  board.phase(orchestrator, "verify", "walk it");
  assert.deepEqual(board.heldBy(w1).sort(), ["src/a.ts", "src/c.ts"], "a phase opening drops no claim");
  code.merged(w1, SHA, ["src/a.ts"]);
  assert.deepEqual(board.heldBy(w1), ["src/c.ts"], "merged: released, the rest stays");
  assert.equal(fileOf("src/a.ts"), undefined, "the page lists who changes a file now");
  code.changes(w2, ["src/d.ts"]);
  board.end(w2);
  assert.equal(fileOf("src/d.ts"), undefined, "ended: released");
  assert.deepEqual(board.heldBy(w2), []);
});

test("an overlap is posted once per pair and path, a path that left the changes and came back included; one who merged the path is no holder", () => {
  const { w1, w2, code } = seated();
  code.changes(w1, ["src/a.ts"]);
  code.changes(w2, ["src/a.ts"]);
  assert.equal(overlaps().length, 1);
  assert.deepEqual(fileOf("src/a.ts")?.holders, ["g/w1", "g/w2"]);
  // a stash, a revert: the path leaves w2's changes and comes back
  code.changes(w2, []);
  assert.deepEqual(fileOf("src/a.ts")?.holders, ["g/w1"]);
  code.changes(w2, ["src/a.ts"]);
  assert.equal(overlaps().length, 1, "not posted again");
  // w1 merges it: w2, who changes it, is told; then w1 holds it no more, and a third change of it overlaps w2 alone
  code.merged(w1, SHA, ["src/a.ts"]);
  assert.deepEqual(lastMerged().mentions ?? [], ["g/w2"]);
  assert.deepEqual(fileOf("src/a.ts")?.holders, ["g/w2"]);
  code.merged(w2, sha("b"), ["src/a.ts"]);
  assert.deepEqual(lastMerged().mentions ?? [], [], "w1 no longer changes it: not told");
  code.changes(w1, ["src/b.ts"]);
  code.changes(w2, ["src/b.ts"]);
  assert.equal(overlaps().length, 2, "another path, another overlap");
});

test("an overlap on a path nobody changed in between is a new one: posted again, once, to whose change came second; never while one still changes it; never past an agreement", () => {
  const { w1, w2, w3, code } = seated();
  const flagged = () => overlaps().map((e) => [e.about, (e.mentions ?? [])[0]]);
  for (const w of [w1, w2, w3]) code.changes(w, ["src/a.ts"]);
  assert.equal(overlaps().length, 2, "w2 on w1, w3 on both in one post");
  // two of the three merge it and change it again while w3 still changes it: w3 was told of each, so neither pair is
  // told again the other way round
  code.merged(w1, SHA, ["src/a.ts"]);
  code.merged(w2, sha("b"), ["src/a.ts"]);
  code.changes(w1, ["src/a.ts"]);
  code.changes(w2, ["src/a.ts"]);
  assert.equal(overlaps().length, 2, "each pair was posted already, whoever changed it second");
  // every one of them is out of it, by a merge, a revert and an end: the next overlap on it is posted again
  code.merged(w1, sha("c"), ["src/a.ts"]);
  code.changes(w2, []);
  board.end(w3);
  assert.equal(fileOf("src/a.ts"), undefined);
  code.changes(w2, ["src/a.ts"]);
  assert.equal(overlaps().length, 2, "alone on it: no overlap");
  code.changes(w1, ["src/a.ts"]);
  assert.equal(overlaps().length, 3);
  assert.deepEqual(flagged().at(-1), ["src/a.ts", "g/w1"], "to w1, whose change came second");
  code.changes(w1, []);
  code.changes(w1, ["src/a.ts"]);
  assert.equal(overlaps().length, 3, "w2 changed it throughout: not again");
  // an agreement about the path outlasts it: these two are not told again
  board.post(w1, "@w2 w1 keeps the top, w2 appends", { kind: "agreement", about: "src/a.ts" });
  code.changes(w1, []);
  code.changes(w2, []);
  code.changes(w2, ["src/a.ts"]);
  code.changes(w1, ["src/a.ts"]);
  assert.equal(overlaps().length, 3);
});

test("a list every member changes: who joins it is told once, of all who share it, and one agreement settles them all", () => {
  const { w1, w2, w3, code } = seated();
  code.changes(w1, ["src/list.json"]);
  code.changes(w2, ["src/list.json", "src/b.ts"]);
  code.changes(w3, ["src/list.json"]);
  const last = overlaps().at(-1)!;
  assert.equal(overlaps().length, 2);
  assert.deepEqual(last.meta, { holder: "g/w1", writer: "g/w3", holders: ["g/w1", "g/w2"] });
  assert.match(last.body, /changes src\/list\.json, which g\/w1 and g\/w2 change too\. Settle it here, in one agreement\./);
  const step = codeEventStep(last as never, w3, "swarm")!;
  assert.match(step, /agree "@w1 @w2 <who changes what>" --with g\/w1,g\/w2 --about src\/list\.json --as g\/w3/);
  // the agreement w3 makes with both binds w1 and w2 to each other too: nobody is told once all start afresh
  board.post(w3, "@w1 @w2 each its own lines", { kind: "agreement", about: "src/list.json" });
  for (const w of [w1, w2, w3]) code.changes(w, []);
  for (const w of [w2, w1, w3]) code.changes(w, ["src/list.json"]);
  assert.equal(overlaps().length, 2);
});

test("members sharing different paths with one are told apart, each with its own paths", () => {
  const { w1, w2, w3, code } = seated();
  code.changes(w1, ["src/a.ts", "src/b.ts"]);
  code.changes(w2, ["src/c.ts"]);
  code.changes(w3, ["src/a.ts", "src/b.ts", "src/c.ts"]);
  assert.deepEqual(overlaps().map((e) => e.meta), [
    { holder: "g/w1", writer: "g/w3", paths: ["src/a.ts", "src/b.ts"] },
    { holder: "g/w2", writer: "g/w3" },
  ]);
});

test("a merged event carries its files; a resolved conflict is told to who merged the file since the merger's branch last met the target, and to who changes it now", () => {
  const { w1, w2, w3, code } = seated();
  code.changes(w2, ["src/a.ts"]);
  assert.deepEqual(code.merged(w2, sha("b"), ["src/a.ts", "src/b.ts"]), []);
  assert.deepEqual((lastMerged().meta as { files?: string[] }).files, ["src/a.ts", "src/b.ts"]);
  // w1 delivers after it and resolved a conflict in a.ts: w2 merged it since w1 joined; w3 changes it now
  code.changes(w3, ["src/a.ts"]);
  code.changes(w1, ["src/a.ts", "src/c.ts"]);
  const told = code.merged(w1, SHA, ["src/a.ts", "src/c.ts"], { files: ["src/a.ts"] });
  assert.deepEqual(told.map((t) => [t.path, t.member]).sort(), [["src/a.ts", "g/w2"], ["src/a.ts", "g/w3"]]);
  assert.deepEqual((lastMerged().meta as { tell: string[] }).tell.sort(), ["g/w2", "g/w3"]);
  // w1 delivers again: w2's merge is in its branch since its last delivery, so only w3, who still changes the file
  code.changes(w1, ["src/a.ts"]);
  assert.deepEqual(code.merged(w1, sha("c"), ["src/a.ts"], { files: ["src/a.ts"] }).map((t) => t.member), ["g/w3"]);
  // conflicts unknown: every merged path is taken for one; w2 last met the target at its own merge, w1 merged a.ts since
  code.changes(w2, ["src/a.ts"]);
  assert.deepEqual(code.merged(w2, sha("d"), ["src/a.ts"]).map((t) => t.member).sort(), ["g/w1", "g/w3"]);
});

