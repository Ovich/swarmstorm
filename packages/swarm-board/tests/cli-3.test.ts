// The CLI's verbs, part 3 of 3: apart so they run side by side. In one file they pass the 10 min a test file has on a slow runner.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openBoard } from "../src/board/board.ts";
import { storedBody, CLI, toolRoot, repo, env, runIn, run, git, SLICES, openRun, fakeAiview, LISTEN, SEATS, openBrainstorm, joinSeat, seqOf, seatsFile, PHASE_CMD } from "./fixtures/cli.ts";

test("status and roster print each member's state, what it is doing, and its two ages, progressAt and aliveAt (D38)", () => {
  const id = openRun();
  const before = Date.now();
  assert.equal(run("join", "--run", String(id), "--seat", "S3", "--doing", "page").status, 0);
  // no activity yet from its link, freshly seated: working (its seating counts as moved), no badge, nothing open; never linked: link never
  assert.match(run("roster").stdout, /review-tool\/S3  run \d+  working  progress \d+s ago, link never  context unknown  doing: page/);
  const roster = JSON.parse(run("roster", "--json").stdout).roster.find((r: { name: string }) => r.name === "review-tool/S3");
  assert.deepEqual([roster.state, roster.activity, roster.aliveAt], ["working", null, null]);
  assert.ok(roster.progressAt >= before - 1000 && roster.progressAt <= Date.now(), "progress counts from the join");
  assert.match(run("status").stdout, /^  review-tool\/S3  working  progress \d+s ago, link never  context unknown$/m);
  const status = JSON.parse(run("status", "--json").stdout).open.find((r: { run: number }) => r.run === id);
  const s3 = status.members.find((m: { name: string }) => m.name === "review-tool/S3");
  assert.deepEqual([s3.state, s3.progressAt, s3.aliveAt], ["working", roster.progressAt, null]);
});

test("on a plan run too: the current phase heads wait, follows the roster at join, and sits beside the title in roster and status", () => {
  const id = openRun();
  const s3 = "review-tool/S3";
  assert.equal(run("join", "--run", String(id), "--seat", "S3", "--doing", "page").status, 0);
  // before any phase: no header
  run("post", "@swarm before", "--as", "review-tool/orchestrator");
  assert.doesNotMatch(run("wait", "--mentions", "--timeout", "200", "--as", s3).stdout, /^phase /m);

  const r = run("phase", "--confirm", "build", "the", "first", "wave", "--as", "review-tool/orchestrator");
  assert.equal(r.status, 0, r.stderr);
  const header = "phase build: the first wave";
  const woken = run("wait", "--mentions", "--as", s3, "--timeout", "3000");
  // G7, G10: the re-arm line first; the phase's text once, in its own event
  assert.match(woken.stdout.split("\n")[0], /^you received a new message: before reading it, start this listener again/);
  assert.equal(woken.stdout.split("the first wave").length - 1, 1, woken.stdout);
  assert.match(woken.stdout, /phase build: the first wave/);

  run("post", "@S3 go", "--as", "review-tool/orchestrator");
  // G10: a wake later in the phase repeats nothing of it
  const later = run("wait", "--mentions", "--timeout", "200", "--as", s3).stdout;
  assert.match(later, /@S3 go/);
  assert.doesNotMatch(later, /the first wave/);

  const joined = run("join", "--run", String(id), "--seat", "S5", "--doing", "skill").stdout.split("\n");
  // G32: S5 owes the phase, so its text is stated once, on the owed line, with no header line besides it
  assert.ok(!joined.includes(header), joined.join("\n"));
  assert.equal(joined.join("\n").split("the first wave").length - 1, 1, joined.join("\n"));

  assert.match(run("roster").stdout, new RegExp(`^run ${id} {2}A plan {2}phase build: the first wave {2}0/2 done$`, "m"));
  assert.match(run("status").stdout, new RegExp(`run ${id} {2}plan {2}review-tool {2}A plan {2}phase build: the first wave {2}0/2 done`));
  assert.deepEqual(JSON.parse(run("status", "--json").stdout).open[0].phase, { name: "build", text: "the first wave" });
});

test("a member owing the open phase is told to do it before any wait: at join, after post and a wake; after done, the wait step again", () => {
  const id = openBrainstorm();
  // join before any phase: the wait step, nothing owed
  const early = joinSeat(id, "architect");
  assert.equal(early.status, 0, early.stderr);
  assert.doesNotMatch(early.stdout, /is open and asks/);
  assert.match(early.stdout.trimEnd().split("\n").at(-1)!, /^wait now, in the foreground .*empty\): node \S+ wait --mentions --as idea\/architect --timeout 150000$/);

  run("phase", "--confirm", "ping", "say", "hi", "--as", "idea/orchestrator");
  const owed = /^phase ping is open and asks: say hi\. Do your part now, then mark it done: node \S+ done ping --as idea\/skeptic$/m;
  // a late join: the do-it step, then only then the wait
  const late = joinSeat(id, "skeptic");
  assert.equal(late.status, 0, late.stderr);
  const lines = late.stdout.trimEnd().split("\n");
  assert.match(lines.at(-2)!, owed);
  assert.match(lines.at(-1)!, /^only then wait, in the foreground .*empty\): node \S+ wait --mentions --as idea\/skeptic --timeout 150000$/);
  const posted = run("post", "hello", "--as", "idea/skeptic");
  // S21: a verb that heard from the member names the phase it owes, its text not again
  assert.match(posted.stdout, /^you owe phase ping: do your part, then mark it done: node \S+ done ping --as idea\/skeptic$/m);
  assert.doesNotMatch(posted.stdout, /say hi/);
  // a member woken by the phase event is told to do it before it waits again
  const woken = run("wait", "--mentions", "--as", "idea/architect", "--timeout", "3000");
  // G7: the phase's text comes once, in its event; the owed step names the phase alone
  assert.equal(woken.stdout.split("say hi").length - 1, 1, woken.stdout);
  assert.match(woken.stdout, /^you owe phase ping: do your part, then mark it done: node \S+ done ping --as idea\/architect$/m);
  assert.match(woken.stdout, /^only then wait again, in the foreground.*: node .* wait --mentions --as idea\/architect/m);

  // after done: the wait step, nothing owed
  assert.equal(run("done", "ping", "--as", "idea/skeptic").status, 0);
  const after = run("post", "again", "--as", "idea/skeptic");
  assert.doesNotMatch(after.stdout, /is open and asks/);
  // a seat that listens in the foreground is told to wait by the join and the wake, not after each post (D9)
  assert.match(after.stdout.trimEnd(), /^#\d+$/);
  // its empty wait owes nothing: no owed step, only the wait
  assert.doesNotMatch(JSON.parse(run("wait", "--mentions", "--timeout", "200", "--as", "idea/skeptic", "--json").stdout).next ?? "", /you owe|is open and asks/);
  // the orchestrator never owes a phase
  assert.doesNotMatch(run("wait", "--mentions", "--timeout", "200", "--as", "idea/orchestrator").stdout, /is open and asks/);
});

test("post --file posts a long body read from a file, guillemets, tables and quotes intact", () => {
  const id = openBrainstorm();
  assert.equal(joinSeat(id, "architect").status, 0);
  const body = "| # | phrase |\n|---|---|\n| 1 | « l'IA propose », \"quoted\" & `ticked` |\n@orchestrator";
  const file = path.join(toolRoot, "post.md");
  fs.writeFileSync(file, `${body}\n`);
  const r = run("post", "--file", file, "--as", "idea/architect");
  assert.equal(r.status, 0, r.stderr);
  const stored = storedBody(seqOf(r.stdout));
  assert.ok(stored?.includes(body), String(stored));
});

test("open --protocol names the run's protocol: status and the board snapshot carry it, null without; a bad name is refused", async () => {
  const slices = path.join(toolRoot, "p.json");
  fs.writeFileSync(slices, SLICES);
  const r = run("open", "--kind", "task", "--group", "tt", "--title", "T", "--seats", slices, "--protocol", "build-verify", "--json");
  assert.equal(r.status, 0, r.stderr);
  const id = JSON.parse(r.stdout).run as number;
  const plain = openRun("other");
  const s = JSON.parse(run("status", "--json").stdout) as { open: { run: number; protocol: string | null }[] };
  assert.equal(s.open.find((o) => o.run === id)?.protocol, "build-verify");
  assert.equal(s.open.find((o) => o.run === plain)?.protocol, null);
  const board = await openBoard(path.join(toolRoot, "swarm.sqlite"));
  try {
    const opened = board.runs().find((x) => x.id === id)!;
    assert.equal(opened.protocol, "build-verify");
    const summary = board.snapshot(opened.repo).runs.find((x) => x.run === id);
    assert.equal(summary?.protocol, "build-verify");
  } finally {
    board.close();
  }
  const bad = run("open", "--kind", "task", "--group", "tt2", "--title", "T", "--seats", slices, "--protocol", "Build Verify");
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /--protocol takes a name in lower case, digits and dashes/);
});

// B7, F6 (test 2.1, fixed in build 2.2): the tool-timeout sentence sits before the colon; what follows it runs as written
test("a printed wait line ends on its bare command, and that command, run as copied, exits 0", () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  const empty = run("wait", "--as", "review-tool/S5", "--mentions", "--timeout", "50").stdout.trimEnd();
  assert.match(empty, /^nothing yet; wait, in the foreground \(it holds 150 s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty\): node /);
  const command = empty.slice(empty.lastIndexOf(": ") + 2);
  assert.doesNotMatch(command, /[()]/, "no prose after the command");
  assert.match(command, / --timeout 150000$/, "v1-c: the foreground re-arm, whatever the caller gave");
  // run as copied, its timeout shortened for the test only
  const words = command.replace(/--timeout 150000$/, "--timeout 50").split(" ");
  assert.equal(words[0], "node");
  const copied = spawnSync(process.execPath, words.slice(1), { cwd: repo, env: env(), encoding: "utf8" });
  assert.equal(copied.status, 0, copied.stderr);
});

test("C1: open under a protocol ends on next: its first phase, the command last and whole, also within the last 6 lines; a plan run too", () => {
  const r = run("open", "--kind", "task", "--group", "c1", "--title", "T", "--seats", seatsFile("c1", ["w1"]), "--protocol", "build-verify");
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.trimEnd().split("\n");
  const last = lines.at(-1)!;
  assert.match(last, /^next: open build-verify's first phase before any task \(its protocol\.md's phase table names them\): /);
  assert.match(last, PHASE_CMD("c1"));
  assert.ok(lines.slice(-6).includes(last));
  const slices = path.join(toolRoot, "c1p.slices.json");
  fs.writeFileSync(slices, SLICES);
  const plan = run("open", "--plan", "c1p", "--title", "T", "--seats", slices, "--protocol", "build-verify");
  assert.match(plan.stdout.trimEnd().split("\n").at(-1)!, /^next: open build-verify's first phase before any task/);
});

test("C2: open with no protocol ends on next: no protocol, workers on call, and the same phase line", () => {
  const r = run("open", "--kind", "task", "--group", "c2", "--title", "T", "--seats", seatsFile("c2", ["w1"]));
  const last = r.stdout.trimEnd().split("\n").at(-1)!;
  assert.match(last, /^next: no protocol, so the workers take tasks on call with no phases; if the approved proposal names a protocol, open its first phase before any task \(its protocol\.md's phase table names them\): /);
  assert.match(last, PHASE_CMD("c2"));
});

test("C3, V4: open says next: once; no post repeats it, the first included; with a phase open, never; a brainstorm, never", () => {
  run("open", "--kind", "task", "--group", "c3", "--title", "T", "--seats", seatsFile("c3", ["w1"]));
  assert.doesNotMatch(run("post", "@w1 task T1: do it", "--as", "c3/orchestrator").stdout, /^next:/m);
  assert.doesNotMatch(run("post", "@w1 task T2", "--as", "c3/orchestrator").stdout, /^next:/m);
  run("open", "--kind", "task", "--group", "c3b", "--title", "T", "--seats", seatsFile("c3b", ["w1"]));
  run("phase", "--confirm", "build", "go", "--as", "c3b/orchestrator");
  assert.doesNotMatch(run("post", "@w1 task T1", "--as", "c3b/orchestrator").stdout, /^next:/m);
  const open = run("open", "--kind", "brainstorm", "--group", "c3c", "--title", "T", "--seats", seatsFile("c3c", ["a"]));
  assert.doesNotMatch(open.stdout, /^next:/m);
  assert.doesNotMatch(run("post", "@a an idea", "--as", "c3c/orchestrator").stdout, /^next:/m);
});

test("C4, V4: --json carries the line as next on open, never on the first post", () => {
  const opened = JSON.parse(run("open", "--kind", "task", "--group", "c4", "--title", "T", "--seats", seatsFile("c4", ["w1"]), "--protocol", "build-verify", "--json").stdout);
  assert.match(opened.next, /^next: open build-verify's first phase/);
  run("open", "--kind", "task", "--group", "c4b", "--title", "T", "--seats", seatsFile("c4b", ["w1"]));
  const posted = JSON.parse(run("post", "@w1 task", "--as", "c4b/orchestrator", "--json").stdout);
  assert.doesNotMatch(String(posted.next), /^next:/);
});

test("idea 3's addition: open --protocol none ends on next: phaseless, with no phase command, and its first post carries no next:", () => {
  const r = run("open", "--kind", "task", "--group", "none1", "--title", "T", "--seats", seatsFile("none1", ["w1"]), "--protocol", "none");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trimEnd().split("\n").at(-1), "next: phaseless: the workers take tasks on call");
  assert.doesNotMatch(run("post", "@w1 task T1", "--as", "none1/orchestrator").stdout, /^next:/m);
  assert.doesNotMatch(String(JSON.parse(run("post", "@w1 task T2", "--as", "none1/orchestrator", "--json").stdout).next), /^next:/);
});

test("post --urgent is the orchestrator's: a member is refused, the orchestrator's wakes a mentions wait with no mention (F8, D10)", () => {
  const id = openBrainstorm();
  joinSeat(id, "architect");
  joinSeat(id, "skeptic");
  const refused = run("post", "now", "--urgent", "--as", "idea/architect");
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /--urgent is the orchestrator's/);
  const sent = run("post", "all stop", "--urgent", "--as", "idea/orchestrator");
  assert.equal(sent.status, 0, sent.stderr);
  const woken = run("wait", "--mentions", "--as", "idea/skeptic", "--timeout", "3000");
  assert.match(woken.stdout, /all stop/);
  assert.equal(run("agree", "x", "--urgent", "--as", "idea/orchestrator").status, 1);
});

test("a foreground re-arm holds 150 s and says why; the wait return has no preamble (F22, D9)", () => {
  const id = openBrainstorm();
  joinSeat(id, "architect");
  joinSeat(id, "skeptic");
  run("post", "@architect hi", "--as", "idea/skeptic");
  const woken = run("wait", "--mentions", "--as", "idea/architect", "--timeout", "3000");
  const first = woken.stdout.split("\n")[0];
  assert.match(first, /^wait again, in the foreground \(it holds 150 s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty\): node \S+ wait --mentions --as idea\/architect --timeout 150000$/);
  assert.doesNotMatch(woken.stdout, /answer on the thread/);
});

test("a seat that waits in the foreground is told no wait after a post or a doing (D9)", () => {
  const id = openBrainstorm();
  joinSeat(id, "architect");
  assert.equal(run("doing", "thinking", "--as", "idea/architect").stdout.trimEnd(), "idea/architect doing: thinking");
  assert.equal(run("post", "hello", "--as", "idea/architect").stdout.trimEnd().split("\n").length, 1);
});

test("the closing line tells the member its link and listener tasks end on their own (F6, D9)", () => {
  const id = openBrainstorm();
  joinSeat(id, "architect");
  run("close", "--run", String(id), "--confirm", "--as", "idea/orchestrator");
  const w = run("wait", "--mentions", "--as", "idea/architect", "--timeout", "1000");
  assert.match(w.stdout, /your link and listener background tasks end on their own now, and their end notices are not news/);
});

test("join prints the run's composition after the you-are line, --json carries it; roster prints it under the run (D3)", () => {
  const id = openBrainstorm();
  const j = joinSeat(id, "architect");
  const lines = j.stdout.split("\n");
  assert.match(lines[0], /^you are idea\/architect/);
  assert.ok(lines.some((l) => /^skeptic[^\n]*: empty$/.test(l)), j.stdout);
  const json = JSON.parse(joinSeat(id, "skeptic", "--json").stdout);
  assert.ok(Array.isArray(json.composition.entries) && json.composition.entries.length === 3, JSON.stringify(json.composition));
  const roster = run("roster").stdout;
  assert.match(roster, /^ {2}seat architect /m);
});

test("board-split D30, D38: a member's own end is refused while its run is open; the orchestrator's end --seat ends it", () => {
  const id = openRun();
  assert.equal(run("join", "--run", String(id), "--seat", "S3", "--doing", "x").status, 0);
  run("wait", "--mentions", "--timeout", "200", "--as", "review-tool/S3");
  const refused = run("end", "--as", "review-tool/S3");
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /end: refused, run \d+ is open: a member never ends itself; your seat stays, wait in the foreground for your next task .*: .* wait --mentions --as review-tool\/S3 --timeout 150000/);
  const notYours = run("end", "--seat", "S3", "--as", "review-tool/S3");
  assert.match(notYours.stderr, /end --seat: only the orchestrator ends a seat/);
  assert.equal(run("end", "--seat", "S3", "--as", "review-tool/orchestrator").status, 0);
  assert.match(run("end", "--seat", "S3", "--as", "review-tool/orchestrator").stdout, /^$/, "S3 already ended: nothing to say");
});

test("seat add is the seat verb's one form; the old name slice is no verb (AGENTS rule 12)", () => {
  const id = String(openRun());
  const added = run("seat", "add", "S9", "--run", id, "--as", "review-tool/orchestrator");
  assert.equal(added.status, 0, added.stderr);
  assert.match(added.stdout, /S9 added/);
  const set = run("seat", "S9", "--run", id);
  assert.equal(set.status, 1);
  assert.match(set.stderr, /^seat: add <id>, the one thing it does/);
  assert.equal(run("slice", "add", "S10", "--run", id, "--as", "review-tool/orchestrator").status, 1);
  const help = run("--help");
  assert.match(help.stdout, /^ {2}seat +add /m);
  assert.doesNotMatch(help.stdout, /^ {2}slice /m);
});

test("G3: on a home other than the default, every printed command carries SWARMSTORM_HOME", () => {
  const id = openRun();
  const r = spawnSync(process.execPath, [CLI, "join", "--run", String(id), "--seat", "S3", "--doing", "home"], { cwd: repo, encoding: "utf8", env: { ...env(), SWARMSTORM_PRINT_HOME: "1" } });
  assert.equal(r.status, 0, r.stderr);
  const commands = r.stdout.split("\n").filter((l) => /: (SWARMSTORM_HOME=\S+ )?node \S+ /.test(l));
  assert.ok(commands.length >= 2, r.stdout);
  for (const l of commands) assert.match(l, /: SWARMSTORM_HOME=\S+ node \S+ /, l);
});

test("the listener line follows the link's report of the member's listener, not its in-wait column (D4, G16)", async () => {
  const id = Number(openRun());
  run("join", "--run", String(id), "--seat", "S5", "--doing", "y");
  run("phase", "--confirm", "build", "build it", "--as", "review-tool/orchestrator"); // board-fixes#D3: owing, so the listener line
  const as = ["--as", "review-tool/S5"];
  const report = async (listener: { running: boolean; endedAt: number | null }): Promise<void> => {
    const board = await openBoard(path.join(toolRoot, "swarm.sqlite"));
    try {
      board.recordActivity(id, "S5", { grewAt: Date.now(), tokens: 1, context: null, openTool: null, lastTool: null, finished: false, listener }, new Date());
    } finally {
      board.close();
    }
  };
  const ends = (r: { stdout: string }): boolean => r.stdout.trimEnd().split("\n").at(-1) === LISTEN("review-tool/S5");
  // running: no line after post or agree
  await report({ running: true, endedAt: null });
  for (const r of [run("post", ...as, "hello"), run("agree", ...as, "S5 edits all of it", "--about", "src/a.ts", "--with", "S3")])
    assert.equal(r.status === 0 && !ends(r), true, r.stdout + r.stderr);
  // none: the line
  await report({ running: false, endedAt: null });
  for (const r of [run("post", ...as, "hello"), run("doing", ...as, "b")]) assert.equal(ends(r), true, r.stdout);
  // V3: a listener whose task ended without a re-arm is no listener, however lately: the line
  await report({ running: false, endedAt: Date.now() - 5_000 });
  assert.equal(ends(run("post", ...as, "again")), true);
});

test("V3: a foreground wait --mentions counts as listening even when the link reports no background listener", async () => {
  const id = Number(openRun());
  run("join", "--run", String(id), "--seat", "S5", "--doing", "y");
  const as = ["--as", "review-tool/S5"];
  const board = await openBoard(path.join(toolRoot, "swarm.sqlite"));
  try {
    board.recordActivity(id, "S5", { grewAt: Date.now(), tokens: 1, context: null, openTool: null, lastTool: null, finished: false, listener: { running: false, endedAt: null } }, new Date());
  } finally {
    board.close();
  }
  const child = spawn(process.execPath, [CLI, "wait", "--mentions", ...as, "--timeout", "15000"], { cwd: repo, env: env() });
  const exited = new Promise<number | null>((resolve) => child.on("exit", resolve));
  try {
    await new Promise((r) => setTimeout(r, 1500));
    assert.doesNotMatch(run("post", ...as, "hello").stdout, /start your listener/);
  } finally {
    run("end", "--seat", "S5", "--as", "review-tool/orchestrator");
    await exited;
  }
});

test("open prints one shape for every kind: the bare run id, then its board URL, then its link (F10)", () => {
  const { launcher } = fakeAiview();
  const slices = path.join(toolRoot, "s.json");
  fs.writeFileSync(slices, SLICES);
  const opened = (...argv: string[]) => {
    const r = spawnSync(process.execPath, [CLI, "open", ...argv, "--title", "T", "--seats", slices], { cwd: repo, encoding: "utf8", env: { ...env(), SWARM_AIVIEW: launcher } });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.split("\n");
  };
  for (const lines of [opened("--plan", "review-tool"), opened("--kind", "brainstorm", "--group", "ideas"), opened("--kind", "task", "--group", "crew")]) {
    assert.match(lines[0], /^\d+$/, lines.join("\n"));
    assert.equal(lines[1], `http://localhost:4321/#board&repo=p&run=${lines[0]}`);
    assert.match(lines[2], /^start your link now/);
  }
});

test("D47: roster takes --project", () => {
  openRun();
  const now = runIn(os.tmpdir(), "roster", "--project", repo);
  assert.equal(now.status, 0, now.stderr);
  assert.equal(now.stderr, "");
  assert.doesNotMatch(run("--help").stdout, /--repo\b/);
});

test("verify 3 F15, F17: --project takes an aiview project's name or a path; an unknown one answers no project; a project with no run says so", () => {
  const launcher = path.join(toolRoot, "projects-aiview.mjs");
  const empty = path.join(toolRoot, "empty");
  fs.mkdirSync(empty);
  git(empty, "init", "-q");
  fs.writeFileSync(launcher, `console.log(JSON.stringify([{ slug: "Mine", paths: [${JSON.stringify(repo)}] }, { slug: "Empty", paths: [${JSON.stringify(empty)}] }]));
`);
  const withAiview = (...argv: string[]) => spawnSync(process.execPath, [CLI, ...argv], { cwd: os.tmpdir(), encoding: "utf8", env: { ...env(), SWARM_AIVIEW: launcher } });
  const id = openRun("authority-run");
  const byName = withAiview("roster", "--project", "Mine", "--json");
  assert.equal(byName.status, 0, byName.stderr);
  assert.deepEqual(JSON.parse(byName.stdout).runs.map((r: { run: number }) => r.run), [id]);
  const byPath = withAiview("roster", "--project", repo, "--json");
  assert.equal(JSON.parse(byPath.stdout).repo, JSON.parse(byName.stdout).repo);
  const unknown = withAiview("roster", "--project", "Nowhere");
  assert.notEqual(unknown.status, 0);
  assert.match(unknown.stderr, /no project Nowhere/);
  // verify-decisions F20: outside any repository, the refusal names the flag that picks the project
  const outside = withAiview("roster", "--json");
  assert.notEqual(outside.status, 0);
  assert.match(outside.stderr, /is in no repository: name the project with --project <name>/);
  const none = withAiview("roster", "--project", "Empty");
  assert.equal(none.status, 0, none.stderr);
  assert.match(none.stdout, /^no open run in /);
});

test("board-split#D28: open --authority stores the orchestrator's roles, read back by status and roster", () => {
  const seats = path.join(toolRoot, "auth.seats.json");
  fs.writeFileSync(seats, SLICES);
  const opened = run("open", "--plan", "decide", "--title", "Decide", "--seats", seats, "--authority", "architect,tech-lead");
  assert.equal(opened.status, 0, opened.stderr);
  const id = Number(opened.stdout.split("\n")[0]);
  const status = JSON.parse(run("status", "--json").stdout) as { open: { run: number; authority: string[] }[] };
  assert.deepEqual(status.open.find((r) => r.run === id)?.authority, ["architect", "tech-lead"]);
  const roster = JSON.parse(run("roster", "--json").stdout) as { runs: { run: number; authority: string[] }[] };
  assert.deepEqual(roster.runs.find((r) => r.run === id)?.authority, ["architect", "tech-lead"]);
  assert.notEqual(run("open", "--plan", "bad", "--title", "B", "--seats", seats, "--authority", "Tech Lead").status, 0);
});

test("gate G5: open --stall-ms under the 10 min floor is raised to it, said in one answer line after the run id", () => {
  const seats = path.join(toolRoot, "g5.seats.json");
  fs.writeFileSync(seats, SEATS);
  const outer: NodeJS.ProcessEnv = { ...env() };
  delete outer.SWARM_STALL_FLOOR_MS;
  const r = spawnSync(process.execPath, [CLI, "open", "--kind", "brainstorm", "--group", "g5", "--title", "t", "--seats", seats, "--stall-ms", "60000"], { cwd: repo, encoding: "utf8", env: outer });
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.split("\n");
  assert.match(lines[0].trim(), /^\d+$/);
  assert.equal(lines[1], "--stall-ms 60000 is under the 600000 ms floor of the stall window: the run uses 600000");
  assert.equal(r.stdout.split("floor of the stall window").length, 2, "said once");
});

test("board-fixes#D6: close takes two steps: the first lists who owes, or gives the closing steps; --confirm closes", () => {
  const id = String(openRun());
  const as = ["--as", "review-tool/orchestrator"];
  assert.equal(run("join", "--run", id, "--seat", "S3", "--doing", "x").status, 0);
  assert.equal(run("phase", "--confirm", "build", "build it", ...as).status, 0);
  const owing = run("close", "--run", id, ...as);
  assert.equal(owing.status, 1);
  assert.match(owing.stderr, new RegExp(`close: not yet, run ${id} has members still owing work: review-tool/S3\. Post no new task`));
  assert.equal(run("done", "build", "--as", "review-tool/S3").status, 0);
  const steps = run("close", "--run", id, ...as);
  assert.equal(steps.status, 1);
  assert.match(steps.stderr, /Post the closing table .*\| task \| seat \| state \| merge sha \|/);
  assert.match(steps.stderr, new RegExp(`close --run ${id} --confirm --as review-tool/orchestrator$`, "m"));
  assert.match(run("close", "--run", id, "--confirm", ...as).stdout, new RegExp(`run ${id} closed`));
});
