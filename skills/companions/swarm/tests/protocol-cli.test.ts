// A protocol brainstorm through the CLI (swarm-protocols S1.1, S2.1, S4.1, S9.1; D9, D14, D18, D21, D22, D31):
// open --protocol and --document, the phase verbs, read as the caller, section claims, the background listener.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openBoard } from "../src/board/board.ts";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "cli", "index.ts");

let toolRoot: string;
let repo: string;

const env = () => ({ ...process.env, SWARM_ROOT: toolRoot, CHARRETTE_HOME: toolRoot });
const run = (...argv: string[]) => spawnSync(process.execPath, [CLI, ...argv], { cwd: repo, encoding: "utf8", env: env() });
const git = (...argv: string[]): void => {
  const r = spawnSync("git", argv, { cwd: repo, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
};

const SEATS = JSON.stringify([
  { id: "advocate", title: "the advocate", slot: "proposer", blockers: [] },
  { id: "skeptic", title: "the skeptic", slot: "critic", blockers: [] },
]);
const DOC = "docs/pricing.md";

beforeEach(() => {
  toolRoot = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-protocol-cli-"));
  repo = path.join(toolRoot, "repo");
  fs.mkdirSync(path.join(repo, "docs"), { recursive: true });
  git("init", "-q");
  fs.writeFileSync(path.join(repo, DOC), "# Pricing\n\n## Goals\n\n## Tiers\n");
  fs.writeFileSync(path.join(repo, "docs", "other.md"), "# Other\n");
  git("add", ".");
  git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "root");
});

afterEach(() => {
  for (let i = 0; ; i++) {
    try {
      fs.rmSync(toolRoot, { recursive: true, force: true });
      return;
    } catch {
      if (i >= 5) return;
      spawnSync(process.execPath, ["-e", "setTimeout(()=>{},200)"]);
    }
  }
});

/** Opens a brainstorm run with both seats joined; `extra` goes to open (--document, --protocol). */
const debate = (...extra: string[]): number => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const r = run("open", "--kind", "brainstorm", "--group", "pricing", "--title", "Pricing tiers", "--seats", seats, ...extra);
  assert.equal(r.status, 0, r.stderr);
  const id = Number(r.stdout.split("\n")[0].trim());
  for (const seat of ["advocate", "skeptic"]) assert.equal(run("join", "--run", String(id), "--seat", seat, "--doing", "thinking").status, 0);
  return id;
};
const ADVOCATE = ["--as", "pricing/advocate"];
const SKEPTIC = ["--as", "pricing/skeptic"];
const ORCHESTRATOR = ["--as", "pricing/orchestrator"];
const seqOf = (out: string): string => /^#(\d+)/m.exec(out)![1];

// ── open --protocol, the phase verbs, read as the caller ──────────────────────

test("protocol-recorded: open --protocol stores the label on the run, as the board's snapshot reads it (D14)", async () => {
  const id = debate("--protocol", "rounds");
  const board = await openBoard(path.join(toolRoot, "swarm.sqlite"));
  try {
    const repos = board.repos();
    assert.equal(repos.flatMap((r) => r.runs).find((r) => r.run === id)!.protocol, "rounds");
  } finally {
    board.close();
  }
});

test("phase open and close by the orchestrator answer the phase; a second open and a seat's open exit non-zero, writing nothing", () => {
  debate();
  const opened = run("phase", "open", "openings", "--blind", "--who", "proposer,critic", ...ORCHESTRATOR);
  assert.equal(opened.status, 0, opened.stderr);
  assert.match(opened.stdout, /^phase 1 openings open, blind, for proposer, critic/);
  const again = run("phase", "open", "again", "--who", "critic", ...ORCHESTRATOR);
  assert.notEqual(again.status, 0);
  assert.match(again.stderr, /phase 1 openings is open/);
  const bySeat = run("phase", "close", ...ADVOCATE);
  assert.notEqual(bySeat.status, 0);
  assert.match(bySeat.stderr, /only the run's orchestrator/);
  const closed = run("phase", "close", ...ORCHESTRATOR);
  assert.equal(closed.status, 0, closed.stderr);
  assert.match(closed.stdout, /^phase 1 openings closed/);
  const none = run("phase", "close", ...ORCHESTRATOR);
  assert.notEqual(none.status, 0);
  assert.match(none.stderr, /no phase is open/);
});

test("cli-read-passes-caller: in an open blind phase a seat reads nothing of another seat's post, its author reads it, and after close the seat does (D18)", () => {
  debate();
  assert.equal(run("phase", "open", "openings", "--blind", "--who", "proposer,critic", ...ORCHESTRATOR).status, 0);
  const seq = seqOf(run("post", "my sealed opening", ...ADVOCATE).stdout);
  const hidden = run("read", seq, ...SKEPTIC);
  assert.equal(hidden.status, 0, hidden.stderr);
  assert.doesNotMatch(hidden.stdout, /my sealed opening/);
  assert.match(run("read", seq, ...ADVOCATE).stdout, /my sealed opening/);
  assert.equal(run("phase", "close", ...ORCHESTRATOR).status, 0);
  assert.match(run("read", seq, ...SKEPTIC).stdout, /my sealed opening/);
});

// ── Section claims (D9, D21, D22) ─────────────────────────────────────────────

test("two-sections-two-seats: in a document run two seats claim two sections, each exit 0 (US4)", () => {
  debate("--document", DOC);
  assert.equal(run("claim", `${DOC}#Goals`, ...ADVOCATE).status, 0);
  assert.equal(run("claim", `${DOC}#Tiers`, ...SKEPTIC).status, 0);
});

test("same-section-refused-naming-holder: a second claim on a held section exits non-zero naming the holder (US4, D21)", () => {
  debate("--document", DOC);
  assert.equal(run("claim", `${DOC}#Goals`, ...ADVOCATE).status, 0);
  const r = run("claim", `${DOC}#Goals`, ...SKEPTIC);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /held by pricing\/advocate/);
});

test("heading-trimmed-case-insensitive: ' goals ' and 'Goals' are one section (D22)", () => {
  debate("--document", DOC);
  assert.equal(run("claim", `${DOC}#Goals`, ...ADVOCATE).status, 0);
  const r = run("claim", `${DOC}# goals `, ...SKEPTIC);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /held by pricing\/advocate/);
});

test("released-section-claimable: after the holder releases it, the section is the other seat's", () => {
  debate("--document", DOC);
  assert.equal(run("claim", `${DOC}#Goals`, ...ADVOCATE).status, 0);
  assert.equal(run("release", `${DOC}#Goals`, ...ADVOCATE).status, 0);
  assert.equal(run("claim", `${DOC}#Goals`, ...SKEPTIC).status, 0);
});

test("bare-path-refused and other-path-refused: a document run claims only sections of its document", () => {
  debate("--document", DOC);
  for (const spec of [DOC, "docs/other.md#Goals", "docs/other.md"]) {
    const r = run("claim", spec, ...ADVOCATE);
    assert.notEqual(r.status, 0, spec);
    assert.match(r.stderr, /claim a section of docs\/pricing\.md, as docs\/pricing\.md#<heading>/, spec);
  }
});

test("brainstorm-without-document-refuses-claim: as before", () => {
  debate();
  const r = run("claim", `${DOC}#Goals`, ...ADVOCATE);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /a brainstorm run has no claims/);
});

test("document-on-plan-run-refused and document-outside-repo-refused", () => {
  const slices = path.join(toolRoot, "slices.json");
  fs.writeFileSync(slices, JSON.stringify([{ id: "S1", title: "s", blockers: [] }]));
  const plan = run("open", "--plan", "code", "--title", "Code", "--slices", slices, "--document", DOC);
  assert.notEqual(plan.status, 0);
  assert.match(plan.stderr, /--document is for a brainstorm run/);
  const outside = path.join(toolRoot, "outside.md");
  fs.writeFileSync(outside, "# Outside\n");
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const r = run("open", "--kind", "brainstorm", "--group", "far", "--title", "Far", "--seats", seats, "--document", outside);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /outside the repository/);
});

// ── The background listener (D31) ─────────────────────────────────────────────

test("listener-line-has-background: join, post and doing print the listener as wait --mentions --background", () => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const id = Number(run("open", "--kind", "brainstorm", "--group", "pricing", "--title", "t", "--seats", seats).stdout.split("\n")[0]);
  const lines = [
    run("join", "--run", String(id), "--seat", "advocate", "--doing", "x").stdout,
    run("post", "hello", ...ADVOCATE).stdout,
    run("doing", "the case", ...ADVOCATE).stdout,
  ].map((out) => out.trimEnd().split("\n").at(-1)!);
  for (const l of lines) assert.match(l, /^start your listener now.* wait --mentions --background --as pricing\/advocate$/);
});

test("join-tells-open-phase: a seat joining after phase-opened is told the open phase and whether its slot is in it (D36)", () => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const r = run("open", "--kind", "brainstorm", "--group", "pricing", "--title", "Pricing tiers", "--seats", seats);
  assert.equal(r.status, 0, r.stderr);
  const id = String(Number(r.stdout.split("\n")[0].trim()));
  assert.equal(run("phase", "open", "pitches", "--blind", "--who", "proposer", ...ORCHESTRATOR).status, 0);
  const advocate = run("join", "--run", id, "--seat", "advocate", "--doing", "late");
  assert.equal(advocate.status, 0, advocate.stderr);
  assert.match(advocate.stdout, /phase 1 pitches is open, blind[^\n]*your slot proposer is in it: act now/);
  const skeptic = run("join", "--run", id, "--seat", "skeptic", "--doing", "late", "--json");
  assert.equal(skeptic.status, 0, skeptic.stderr);
  assert.deepEqual(JSON.parse(skeptic.stdout).phase, { ord: 1, name: "pitches", blind: true, who: ["proposer"], yours: false });
});

test("join-without-phase: no phase line and phase null when none is open", () => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const r = run("open", "--kind", "brainstorm", "--group", "pricing", "--title", "Pricing tiers", "--seats", seats);
  const id = String(Number(r.stdout.split("\n")[0].trim()));
  const j = run("join", "--run", id, "--seat", "advocate", "--doing", "early", "--json");
  assert.equal(JSON.parse(j.stdout).phase, null);
  assert.doesNotMatch(run("join", "--run", id, "--seat", "skeptic", "--doing", "early").stdout, /^phase /m);
});

test("wait-names-the-phase-to-act-on: a delivery carrying a phase opening says whether the seat acts now (D38)", () => {
  const id = String(debate());
  assert.equal(run("phase", "open", "pitches", "--blind", "--who", "proposer", ...ORCHESTRATOR).status, 0);
  const advocate = run("deliver", ...ADVOCATE);
  assert.match(advocate.stdout, /^phase 1 pitches is open, blind[^\n]*your slot proposer is in it: act now/m);
  const skeptic = run("deliver", ...SKEPTIC, "--json");
  assert.match(JSON.parse(skeptic.stdout).phase, /your slot critic is not in it/);
  void id;
});
