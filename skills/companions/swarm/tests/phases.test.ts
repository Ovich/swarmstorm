// A protocol run's phases on the board (swarm-protocols S1.1, S2.1, S3.1; D8, D13-D20, D28): the orchestrator opens
// and closes them, posts carry them, an open blind phase hides a seat's posts from the other seats, and a seat's
// `wait --mentions` wakes by the phase. Read through the Board's verbs and its snapshot only.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { openBoard, type Board, type Delivery, type Participant } from "../src/board/board.ts";
import { wakes } from "../src/board/events.ts";

const REPO = "/repos/one/.git";
// three seats, three slots: the protocol's who names slots, not seats (D3, D13)
const SEATS = [
  { id: "advocate", title: "the advocate", slot: "proposer", blockers: [] },
  { id: "skeptic", title: "the skeptic", slot: "critic", blockers: [] },
  { id: "judge", title: "the judge", slot: "judge", blockers: [] },
];

let dir: string;
let board: Board;

beforeEach(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-phases-"));
  board = await openBoard(path.join(dir, "swarm.sqlite"));
});

afterEach(() => {
  board.close();
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

const debate = (protocol: string | null = "rounds") => {
  const run = board.openRun({ repo: REPO, kind: "brainstorm", group: "pricing", title: "Pricing tiers", protocol, seats: SEATS });
  const seat = (id: string): Participant => board.join({ run: run.id, slice: id, doing: "thinking", files: [], on: [] }).runner;
  const advocate = seat("advocate");
  const skeptic = seat("skeptic");
  const judge = seat("judge");
  const orchestrator = board.participant("pricing/orchestrator")!;
  for (const p of [advocate, skeptic, judge, orchestrator]) board.deliver(p); // the join events
  return { run, advocate, skeptic, judge, orchestrator };
};

/** Every seq a delivery hands over, in full or as a line. */
const seqs = (d: Delivery): number[] => [...d.full.map((m) => m.seq), ...d.lines.map((l) => Number(/^#(\d+)/.exec(l)![1]))].sort((a, b) => a - b);
/** What a seat's `wait --mentions` returns now: what woke it, or nothing within a short timeout. */
const woken = (p: Participant): Promise<Delivery> => board.wait(p, { timeoutMs: 250, mentionsOnly: true });

// ── Phase ─────────────────────────────────────────────────────────────────────

test("open-tags-posts: a post made while a phase is open carries its ord; post-outside-untagged: after close a post carries none", () => {
  const { advocate, orchestrator, run } = debate();
  const before = board.post(advocate, "before any phase");
  assert.equal(before.phase, null);
  const phase = board.openPhase(orchestrator, { name: "openings", blind: false, who: ["proposer", "critic"] });
  assert.equal(phase.ord, 1);
  assert.equal(board.currentPhase(run.id)?.ord, 1);
  assert.equal(board.post(advocate, "my opening").phase, 1);
  board.closePhase(orchestrator);
  assert.equal(board.currentPhase(run.id), null);
  assert.equal(board.post(advocate, "after the phase").phase, null);
});

test("ord-increases-from-1 and who-stored-as-slot-list: phases number 1, 2 per run, each keeping its who as slot ids (D13)", () => {
  const { orchestrator, run } = debate();
  board.openPhase(orchestrator, { name: "openings", blind: true, who: ["proposer", "critic"] });
  const first = board.closePhase(orchestrator);
  const second = board.openPhase(orchestrator, { name: "verdict", blind: false, who: ["judge"] });
  assert.deepEqual([first.ord, first.name, first.blind, first.who], [1, "openings", true, ["proposer", "critic"]]);
  assert.ok(first.closedAt);
  assert.deepEqual([second.ord, second.who, second.closedAt], [2, ["judge"], null]);
  assert.deepEqual(
    board.snapshot(REPO).phases.filter((p) => p.run === run.id).map((p) => [p.ord, p.name, p.blind, p.who, p.closedAt === null]),
    [
      [1, "openings", true, ["proposer", "critic"], false],
      [2, "verdict", false, ["judge"], true],
    ],
  );
});

test("second-open-refused: a phase open while one is open throws and writes nothing", () => {
  const { orchestrator, run } = debate();
  board.openPhase(orchestrator, { name: "openings", blind: false, who: ["proposer"] });
  const events = board.snapshot(REPO).events.length;
  assert.throws(() => board.openPhase(orchestrator, { name: "again", blind: false, who: ["critic"] }), /phase 1 openings is open/);
  assert.equal(board.snapshot(REPO).events.length, events);
  assert.equal(board.currentPhase(run.id)?.name, "openings");
  assert.equal(board.snapshot(REPO).phases.length, 1);
});

test("close-without-open-refused: phase close with no open phase throws", () => {
  const { orchestrator } = debate();
  assert.throws(() => board.closePhase(orchestrator), /no phase is open/);
});

test("non-orchestrator-refused: a seat can neither open nor close a phase", () => {
  const { advocate, orchestrator } = debate();
  assert.throws(() => board.openPhase(advocate, { name: "mine", blind: false, who: ["proposer"] }), /only the run's orchestrator/);
  board.openPhase(orchestrator, { name: "openings", blind: false, who: ["proposer"] });
  assert.throws(() => board.closePhase(advocate), /only the run's orchestrator/);
});

test("closed-run-refused: a closed run opens no phase", () => {
  const { orchestrator, run } = debate();
  board.closeRun(run.id);
  assert.throws(() => board.openPhase(orchestrator, { name: "late", blind: false, who: ["proposer"] }), /is closed/);
});

test("unknown-slot-refused: phase open names only the slots the run's seats fill (D16)", () => {
  const { orchestrator } = debate();
  assert.throws(() => board.openPhase(orchestrator, { name: "openings", blind: false, who: ["proposer", "jester"] }), /fills slot jester; the run's slots are/);
  assert.equal(board.snapshot(REPO).phases.length, 0);
});

test("seat-slot-from-seats-file: a seat carries the slot its seats file entry names (D15)", () => {
  const { advocate, judge } = debate();
  assert.equal(board.participant(advocate.name)!.slot, "proposer");
  assert.equal(board.participant(judge.name)!.slot, "judge");
});

test("phase-events-named: phase-opened and phase-closed are posted, each carrying the phase it announces", () => {
  const { orchestrator, run } = debate();
  board.openPhase(orchestrator, { name: "openings", blind: true, who: ["proposer", "critic"] });
  board.closePhase(orchestrator);
  const events = board.snapshot(REPO).events.filter((e) => e.run === run.id && (e.event === "phase-opened" || e.event === "phase-closed"));
  assert.deepEqual(events.map((e) => [e.event, e.phase]), [
    ["phase-opened", 1],
    ["phase-closed", 1],
  ]);
});

test("protocol-recorded and snapshot-carries-phases: the run's protocol label and its phases reach the snapshot; events carry phase (D14, D17)", () => {
  const { run, advocate, orchestrator } = debate("rounds");
  board.openPhase(orchestrator, { name: "openings", blind: false, who: ["proposer"] });
  const post = board.post(advocate, "my opening");
  const snap = board.snapshot(REPO);
  assert.equal(snap.runs.find((r) => r.run === run.id)!.protocol, "rounds");
  assert.equal(board.runs().find((r) => r.id === run.id)!.protocol, "rounds");
  assert.equal(snap.events.find((e) => e.seq === post.seq)!.phase, 1);
  assert.deepEqual(snap.phases.map((p) => [p.run, p.ord, p.name]), [[run.id, 1, "openings"]]);
  const plain = board.openRun({ repo: REPO, kind: "brainstorm", group: "plain", title: "No protocol", seats: SEATS });
  assert.equal(board.snapshot(REPO).runs.find((r) => r.run === plain.id)!.protocol, null);
});

test("migration-keeps-messages: a store from before phases opens, gains phases, messages.phase, slots and protocol, and loses nothing", async () => {
  const file = path.join(dir, "old.sqlite");
  const old = await openBoard(file);
  const run = old.openRun({ repo: REPO, kind: "brainstorm", group: "old", title: "Old", seats: SEATS.map(({ slot: _, ...s }) => s) });
  const seat = old.join({ run: run.id, slice: "advocate", doing: "x", files: [], on: [] }).runner;
  const kept = old.post(seat, "a post from before");
  old.close();
  // take the store back to before swarm-protocols: no phases table, none of its columns
  const raw = new DatabaseSync(file);
  raw.exec("DROP TABLE phases");
  for (const [table, column] of [["messages", "phase"], ["slices", "slot"], ["participants", "slot"], ["runs", "protocol"]]) raw.exec(`ALTER TABLE ${table} DROP COLUMN ${column}`);
  raw.close();
  const reopened = await openBoard(file);
  try {
    const m = reopened.read(kept.seq);
    assert.equal(m.body, "a post from before");
    assert.equal(m.phase, null);
    assert.equal(reopened.snapshot(REPO).runs[0].protocol, null);
    assert.deepEqual(reopened.snapshot(REPO).phases, []);
  } finally {
    reopened.close();
  }
});

// ── Visibility ────────────────────────────────────────────────────────────────

const blindOpenings = () => {
  const d = debate();
  board.openPhase(d.orchestrator, { name: "openings", blind: true, who: ["proposer", "critic"] });
  for (const p of [d.advocate, d.skeptic, d.judge, d.orchestrator]) board.deliver(p); // the phase-opened event
  return d;
};

test("blind-hidden-from-peer-deliver: a seat is not delivered another seat's post of an open blind phase", () => {
  const { advocate, skeptic } = blindOpenings();
  const blind = board.post(advocate, "my sealed opening");
  assert.ok(!seqs(board.deliver(skeptic)).includes(blind.seq));
});

test("blind-hidden-from-peer-read: a seat's read of that post returns null (D18); unknown-seq-still-throws", () => {
  const { advocate, skeptic } = blindOpenings();
  const blind = board.post(advocate, "my sealed opening");
  assert.equal(board.read(blind.seq, skeptic), null);
  assert.throws(() => board.read(blind.seq + 1000, skeptic), /unknown message/);
});

test("blind-visible-after-close: at close the post reads and the next deliver hands it over, not marked before", () => {
  const { advocate, skeptic, orchestrator } = blindOpenings();
  const blind = board.post(advocate, "my sealed opening");
  board.deliver(skeptic); // hidden: not delivered, so not marked
  board.closePhase(orchestrator);
  assert.equal(board.read(blind.seq, skeptic)?.body, "my sealed opening");
  assert.ok(seqs(board.deliver(skeptic)).includes(blind.seq));
});

test("author-sees-own-blind and orchestrator-sees-blind", () => {
  const { advocate, orchestrator } = blindOpenings();
  const blind = board.post(advocate, "my sealed opening");
  assert.equal(board.read(blind.seq, advocate)?.seq, blind.seq);
  assert.equal(board.read(blind.seq, orchestrator)?.seq, blind.seq);
  assert.ok(seqs(board.deliver(orchestrator)).includes(blind.seq));
});

test("open-phase-unfiltered and no-phase-unfiltered: a seat reads another's post of an open phase or outside any phase", () => {
  const { advocate, skeptic, orchestrator } = debate();
  const outside = board.post(advocate, "outside any phase");
  board.openPhase(orchestrator, { name: "debate", blind: false, who: ["proposer", "critic"] });
  const open = board.post(advocate, "in the open");
  assert.equal(board.read(outside.seq, skeptic)?.seq, outside.seq);
  assert.equal(board.read(open.seq, skeptic)?.seq, open.seq);
  const got = seqs(board.deliver(skeptic));
  assert.ok(got.includes(outside.seq) && got.includes(open.seq));
});

test("the person's snapshot shows a blind post while the phase is open (plan §6)", () => {
  const { advocate } = blindOpenings();
  const blind = board.post(advocate, "my sealed opening");
  assert.ok(board.snapshot(REPO).events.some((e) => e.seq === blind.seq));
});

// ── Wakes ─────────────────────────────────────────────────────────────────────

test("open-phase-wakes-who-slot: an unmentioned post of an open phase wakes a seat whose slot is in who (D19)", async () => {
  const { advocate, skeptic, orchestrator } = debate();
  board.openPhase(orchestrator, { name: "debate", blind: false, who: ["proposer", "critic"] });
  board.deliver(skeptic);
  const post = board.post(advocate, "my case, no mention");
  assert.deepEqual((await woken(skeptic)).full.map((m) => m.seq), [post.seq]);
});

test("open-phase-skips-slot-not-in-who: the same post leaves a seat whose slot the phase does not name asleep", async () => {
  const { advocate, judge, orchestrator } = debate();
  board.openPhase(orchestrator, { name: "debate", blind: false, who: ["proposer", "critic"] });
  board.deliver(judge);
  board.post(advocate, "my case, no mention");
  assert.deepEqual(await woken(judge), { full: [], lines: [] });
});

test("blind-phase-no-wake-unmentioned: an unmentioned post of a blind phase wakes no seat", async () => {
  const { advocate, skeptic, judge } = blindOpenings();
  board.post(advocate, "my sealed opening");
  for (const p of [skeptic, judge]) assert.deepEqual(await woken(p), { full: [], lines: [] }, p.name);
});

test("blind-close-wakes-every-seat-once: a blind phase's close wakes each seat once", async () => {
  const { advocate, skeptic, judge, orchestrator } = blindOpenings();
  board.post(advocate, "my sealed opening");
  board.closePhase(orchestrator);
  for (const p of [advocate, skeptic, judge]) {
    const d = await woken(p);
    assert.ok(d.full.some((m) => m.event === "phase-closed"), `${p.name} woken by the close`);
    assert.deepEqual(await woken(p), { full: [], lines: [] }, `${p.name} woken once`);
  }
});

test("mention-always-wakes: a mention wakes in an open phase, in a blind one and outside any (wakes); the orchestrator's mention reaches a seat in a blind phase", async () => {
  const me: Participant = { ...debate().judge, slot: "judge" };
  const m = { seq: 9, repo: REPO, from: "pricing/advocate", body: "@judge", about: null, kind: "msg" as const, mentions: [me.name], at: "", run: me.run, endorses: null, event: null };
  for (const phase of [{ blind: false, who: ["proposer"] }, { blind: true, who: ["proposer"] }, null]) assert.ok(wakes(m, me, [], phase), JSON.stringify(phase));
  const { judge, orchestrator } = blindOpenings();
  const ask = board.post(orchestrator, "@judge be ready for the verdict");
  assert.deepEqual((await woken(judge)).full.map((x) => x.seq), [ask.seq]);
});

test("no-phase-as-before: outside any phase an unmentioned post wakes no seat", async () => {
  const { advocate, skeptic } = debate();
  board.post(advocate, "just talk");
  assert.deepEqual(await woken(skeptic), { full: [], lines: [] });
});

test("own-post-never-wakes: a seat's own post of an open phase that names its slot does not wake it", async () => {
  const { advocate, orchestrator } = debate();
  board.openPhase(orchestrator, { name: "debate", blind: false, who: ["proposer"] });
  board.deliver(advocate);
  board.post(advocate, "my case");
  assert.deepEqual(await woken(advocate), { full: [], lines: [] });
});

test("plan-run-unchanged: a plan runner reads no phase, whatever the phase passed to wakes (D20)", () => {
  const plan = board.openRun({ repo: REPO, group: "code", title: "Code", seats: [{ id: "S1", title: "s", blockers: [] }] });
  const runner: Participant = { ...board.join({ run: plan.id, slice: "S1", doing: "x", files: [] }).runner, slot: "proposer" };
  const m = { seq: 9, repo: REPO, from: "code/orchestrator", body: "x", about: null, kind: "event" as const, mentions: [], at: "", run: plan.id, endorses: null, event: "phase-closed" as const };
  for (const phase of [{ blind: false, who: ["proposer"] }, { blind: true, who: ["proposer"] }, null]) assert.equal(wakes(m, runner, [], phase), false, JSON.stringify(phase));
});

test("plain-wait-contract-kept: a plain wait still returns every own-run post (D28)", async () => {
  const { advocate, judge, orchestrator } = debate();
  board.openPhase(orchestrator, { name: "debate", blind: false, who: ["proposer"] });
  board.deliver(judge);
  const post = board.post(advocate, "my case");
  assert.deepEqual(seqs(await board.wait(judge, { timeoutMs: 250 })), [post.seq]);
});

// ── Last act (D30) ────────────────────────────────────────────────────────────

const rosterOf = (p: Participant) => board.snapshot(REPO).roster.find((r) => r.runner === p.name)!;

test("last-act-on-call: a post and a doing move lastAct", async () => {
  const { advocate } = debate();
  let before = rosterOf(advocate).lastAct;
  for (const act of [() => board.post(advocate, "x"), () => board.setDoing(advocate, "y")]) {
    await new Promise((r) => setTimeout(r, 5));
    act();
    const after = rosterOf(advocate).lastAct;
    assert.ok(after > before, `${after} > ${before}`);
    before = after;
  }
});

test("wait-poll-no-last-act: a pending wait's looks move lastCall, not lastAct", async () => {
  const { advocate } = debate();
  await board.wait(advocate, { timeoutMs: 2300, mentionsOnly: true, background: true });
  const r = rosterOf(advocate);
  assert.ok(Date.parse(r.lastCall) - Date.parse(r.lastAct) >= 1000, `lastCall ${r.lastCall}, lastAct ${r.lastAct}`);
});

test("blind-open-wakes-its-seats: a blind phase's opening wakes the seats its who names, and only them (D37)", async () => {
  const d = debate();
  for (const p of [d.advocate, d.skeptic, d.judge]) board.deliver(p);
  board.openPhase(d.orchestrator, { name: "openings", blind: true, who: ["proposer"] });
  assert.ok((await woken(d.advocate)).full.some((m) => m.event === "phase-opened"), "the proposer is woken by the opening");
  assert.deepEqual(await woken(d.skeptic), { full: [], lines: [] }, "a seat outside who is not woken");
});
