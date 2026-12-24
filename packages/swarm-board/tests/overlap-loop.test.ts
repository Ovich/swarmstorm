// When two members' changes are worth telling them, checked in a loop: scenarios of real git worktrees on a real board,
// some named, some drawn at random from a seed, every flag held against a model kept apart (fixtures/overlap-sim.ts). A
// failing seed is printed with its story and gives the same scenario again. More of them: `npm run overlap-soak`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { simulate, type Outcome } from "./fixtures/overlap-sim.ts";

process.env.SWARM_OVERLAP_SETTLE_MS = "10000";

const faultless = (r: Outcome): void => assert.deepEqual(r.faults, [], `${r.faults.join("\n")}\nthe story:\n${r.story.join("\n")}`);

test("another's work copied in and dropped seconds later, or a branch taken over, is told to nobody", async () => {
  const r = await simulate(1, 0, ["w1 edit", "w1 edit", "w1 edit", "w3 copy-and-drop w1", "w2 take-over w1"]);
  faultless(r);
  assert.deepEqual(r.flags, []);
});

test("a member working on top of another's branch: the files it only took are told to nobody, however the other goes on", async () => {
  const r = await simulate(1, 0, ["w1 edit f0,f1,f2", "w1 commit", "w2 edit f5", "w2 rebase-onto w1", "w1 edit f0,f1", "w1 amend", "w3 edit f6", "w3 rebase-onto w1", "w1 edit f2", "w1 amend", "w1 rebase"]);
  faultless(r);
  assert.deepEqual(r.flags, []);
});

test("a file taken from another, then changed by both, is told", async () => {
  const r = await simulate(1, 0, ["w1 edit f0,f1,f2", "w1 commit", "w2 rebase-onto w1", "w2 edit f0", "w1 edit f0,f1"]);
  faultless(r);
  assert.deepEqual(r.flags.map((f) => f.paths), [["src/f0.txt"]]);
});

test("a member holding the merge lock is told of no overlap; the others are, of what it changes too", async () => {
  // w2's overlap comes due while it delivers: its merge ends it, w1 hearing of that
  const quiet = await simulate(1, 0, ["w1 edit f0", "w2 edit f0 +2", "w2 merge"]);
  faultless(quiet);
  assert.deepEqual(quiet.flags, []);
  const told = await simulate(1, 0, ["w1 edit f0", "w2 edit f0 +2", "w1 merge"]);
  faultless(told);
  assert.deepEqual(told.flags.map((f) => [f.writer, f.holder]), [["w2", "w1"]]);
});

test("an agreement made before the overlap: nobody is told", async () => {
  const r = await simulate(2, 0, ["w1 agree-first w2", "w1 wait", "w2 stash", "w2 wait"]);
  faultless(r);
  assert.deepEqual(r.flags, []);
});

for (const seed of [2, 5, 8]) test(`at random, seed ${seed}: every lasting overlap is told once, nothing else is`, async () => faultless(await simulate(seed, 25)));

test("the loop itself: with the wait taken out, it finds the fault", async () => {
  process.env.SWARM_OVERLAP_SETTLE_MS = "0";
  try {
    const r = await simulate(1, 0, ["w1 edit", "w2 edit", "w3 copy-and-drop w1", "w1 edit", "w2 edit", "w3 edit"]);
    assert.match(r.faults.join("\n"), /only just begun to change it/);
  } finally {
    process.env.SWARM_OVERLAP_SETTLE_MS = "10000";
  }
});
