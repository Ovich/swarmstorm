// The CLI's verbs, part 2 of 3: apart so they run side by side. In one file they pass the 10 min a test file has on a slow runner.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { VERB_USAGE } from "../src/cli/answer/index.ts";
import { storedBody, CLI, toolRoot, repo, env, run, git, openRun, START_LINK, lock, SEATS, openBrainstorm, joinSeat, seqOf } from "./fixtures/cli.ts";

test("status has no server: the data home, the store and the open runs", () => {
  const empty = run("status", "--json");
  assert.equal(empty.status, 0, empty.stderr);
  assert.deepEqual(Object.keys(JSON.parse(empty.stdout)).sort(), ["home", "mergeLocks", "open", "orchestrators", "runs", "sqlite"]);
  const id = openRun();
  const s = JSON.parse(run("status", "--json").stdout);
  assert.deepEqual(Object.keys(s).sort(), ["home", "mergeLocks", "open", "orchestrators", "runs", "sqlite"]);
  assert.equal(s.home, toolRoot);
  assert.equal(s.runs, 1);
  const text = run("status").stdout;
  assert.match(text, new RegExp(`^run ${id} `, "m"));
  assert.doesNotMatch(text, /^page /m);
  assert.doesNotMatch(text, /serve|localhost/);
});

test("status gives each open run its last activity; a run idle a day is the board's to archive, so status flags none", () => {
  const id = openRun();
  const fresh = JSON.parse(run("status", "--json").stdout).open.find((o: { run: number }) => o.run === id);
  assert.ok(fresh.lastActivity);
  assert.equal("forgotten" in fresh, false);
  assert.doesNotMatch(run("status").stdout, /no activity for/);
});

test("open --kind brainstorm --group --seats opens a brainstorm run; a seat's role is accepted", () => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const r = run("open", "--kind", "brainstorm", "--group", "idea", "--title", "An idea", "--seats", seats, "--json");
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.kind, "brainstorm");
  assert.equal(out.group, "idea");
  assert.equal(out.plan, "idea");
  assert.equal(JSON.parse(run("status", "--json").stdout).runs, 1);
});

test("open refuses an unknown kind, --plan with a brainstorm kind, and a missing group", () => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const nope = run("open", "--kind", "nope", "--group", "g", "--title", "t", "--seats", seats);
  assert.equal(nope.status, 1);
  assert.match(nope.stderr, /unknown kind nope: the kinds are plan, brainstorm, task/);
  const both = run("open", "--kind", "brainstorm", "--plan", "g", "--title", "t", "--seats", seats);
  assert.equal(both.status, 1);
  assert.match(both.stderr, /--plan means --kind plan/);
  const noGroup = run("open", "--kind", "brainstorm", "--title", "t", "--seats", seats);
  assert.equal(noGroup.status, 1);
  assert.match(noGroup.stderr, /--group <slug> is required/);
});

test("a seats file entry without an id is refused", () => {
  const seats = path.join(toolRoot, "bad.json");
  fs.writeFileSync(seats, JSON.stringify([{ role: "x" }]));
  const r = run("open", "--kind", "brainstorm", "--group", "g", "--title", "t", "--seats", seats);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /without an id/);
});

test("join takes --seat alone; the removed --slice flag and a missing --seat exit 1", () => {
  const id = openRun();
  const r = run("join", "--run", String(id), "--seat", "S3", "--doing", "the page");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /you are review-tool\/S3/);
  const old = run("join", "--run", String(id), "--slice", "S5", "--doing", "x");
  assert.equal(old.status, 1);
  assert.match(old.stderr, /--seat is required/);
});

test("a seat joining from the shared checkout is told its --as and its next commands, the listener before the link line", () => {
  const id = openBrainstorm();
  const r = joinSeat(id, "architect");
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.trimEnd().split("\n");
  assert.match(lines[0], /^you are idea\/architect/);
  assert.ok(lines.includes("pass --as idea/architect on every call: this checkout is shared, the board cannot tell you apart"));
  for (const verb of ["post", "agree", "endorse", "wait --mentions"]) {
    assert.ok(lines.some((l) => l.includes(` ${verb} `) && l.includes("--as idea/architect")), `${verb} line with --as`);
  }
  assert.doesNotMatch(r.stdout, /slice/);
  // a seat waits in the foreground, never a background listener
  assert.equal(lines.at(-2), START_LINK("idea/architect", String(id)));
  assert.match(lines.at(-1)!, /^wait now, in the foreground \(never a background listener: a seat that ends its turn is lost; it holds 150 s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty\): node \S+ wait --mentions --as idea\/architect --timeout 150000$/);
  const json = JSON.parse(run("join", "--run", String(id), "--seat", "skeptic", "--doing", "doubting", "--json").stdout);
  assert.equal(json.as, "idea/skeptic");
  assert.equal(json.commands.length, 4);
  assert.ok(json.commands.every((c: string) => c.includes("--as idea/skeptic")));
});

test("every join tells the member its posts are markdown, before the link line: a worker and a brainswarm seat alike", () => {
  const markdown = /^posts are markdown, rendered on the board: .*mermaid block; more than one line goes through post --file <path>$/;
  const lines = joinSeat(openBrainstorm(), "architect").stdout.trimEnd().split("\n");
  assert.match(lines.at(-3)!, markdown);
  const member = run("join", "--run", String(openRun()), "--seat", "S3", "--doing", "x");
  assert.equal(member.status, 0, member.stderr);
  assert.ok(member.stdout.split("\n").some((l) => markdown.test(l)), member.stdout);
});

test("a seat's --files is refused by the board", () => {
  const id = openBrainstorm();
  const r = joinSeat(id, "architect", "--files", "src/x.ts");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /join: a brainstorm run has no claims/);
});

test("one conversation: a post in the run and a cross-run mention post alike (D12)", () => {
  const id = openBrainstorm();
  joinSeat(id, "architect");
  joinSeat(id, "skeptic");
  const inRun = run("post", "in the run", "--about", "D3", "--as", "idea/architect");
  assert.match(inRun.stdout, /^#\d+$/m);
  const other = openRun();
  run("join", "--run", String(other), "--seat", "S3", "--doing", "x");
  const cross = run("post", "@review-tool/S3 a question", "--as", "idea/architect");
  assert.equal(cross.status, 0, cross.stderr);
  assert.match(cross.stdout, /^#\d+$/m);
});

test("endorse backs an agreement and prints its seq; a plain post exits 1", () => {
  const id = openBrainstorm();
  joinSeat(id, "architect");
  joinSeat(id, "skeptic");
  const agreed = run("agree", "we keep D3 because it is simple", "--about", "D3", "--as", "idea/architect");
  const ok = run("endorse", `#${seqOf(agreed.stdout)}`, "--as", "idea/skeptic");
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /^#\d+/);
  const plain = run("post", "just a note", "--as", "idea/architect");
  const bad = run("endorse", seqOf(plain.stdout), "--as", "idea/skeptic");
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /is not an agreement/);
});

test("a seat's wait that receives an agreement prints the back-it line; a plan member's does not", () => {
  const id = openBrainstorm();
  joinSeat(id, "architect");
  joinSeat(id, "skeptic");
  const agreed = run("agree", "@skeptic we keep D3", "--about", "D3", "--as", "idea/architect");
  const w = run("wait", "--mentions", "--timeout", "2000", "--as", "idea/skeptic");
  assert.equal(w.status, 0, w.stderr);
  assert.match(w.stdout, new RegExp(`back it: node \\S+ endorse ${seqOf(agreed.stdout)} --as idea/skeptic`));
  const plan = openRun();
  run("join", "--run", String(plan), "--seat", "S3", "--doing", "x");
  run("join", "--run", String(plan), "--seat", "S5", "--doing", "y");
  run("agree", "@S5 S3 owns the page", "--as", "review-tool/S3");
  const pw = run("wait", "--mentions", "--timeout", "2000", "--as", "review-tool/S5");
  assert.equal(pw.status, 0, pw.stderr);
  assert.match(pw.stdout, /S3 owns the page/);
  assert.doesNotMatch(pw.stdout, /back it:/);
});

test("board-split D12: the code verbs, called by a seat with no code pack, exit 1 on one line naming the verb and the seat kind", () => {
  const id = openBrainstorm();
  joinSeat(id, "architect");
  for (const argv of [["merge-lock", "--lock-only", "--onto", "main"], ["merged", "--report", "-", "abc"]]) {
    const r = run(...argv, "--as", "idea/architect");
    assert.equal(r.status, 1, argv.join(" "));
    assert.equal(r.stderr, `swarm: ${argv[0]}: refused: ${argv[0]} is a worker's verb, and a seat holds no files; your verbs are in --help
`);
  }
});

test("--help prints the core verbs, --help code the merge verbs; no verb the core usage", () => {
  const core = run("--help");
  assert.equal(core.status, 0);
  for (const v of ["open", "join", "post", "agree", "endorse", "wait"]) assert.match(core.stdout, new RegExp(`^  ${v} `, "m"));
  for (const v of ["merge-lock", "merged"]) assert.doesNotMatch(core.stdout, new RegExp(`^  ${v} `, "m"));
  assert.match(core.stdout.trimEnd().split("\n").at(-1)!, /^a member is <group>\/<seat>, the orchestrator <group>\/orchestrator/);
  const code = run("--help", "code");
  assert.equal(code.status, 0);
  for (const v of ["merge-lock", "merged"]) assert.match(code.stdout, new RegExp(`^  ${v} `, "m"));
  const none = run();
  assert.equal(none.status, 1);
  assert.match(none.stderr, /^  endorse /m);
  assert.doesNotMatch(none.stderr, /^  claim /m);
});

test("<verb> --help and -h print that verb's usage and run nothing, for every verb", async () => {
  const id = openRun();
  const before = run("thread", "--run", String(id), "--json").stdout;
  const asked = Object.keys(VERB_USAGE).flatMap((verb) => ["--help", "-h"].map((flag) => ({ verb, flag })));
  const ask = ({ verb, flag }: { verb: string; flag: string }) =>
    new Promise<void>((done, failed) => {
      const argv = [CLI, verb, "--run", String(id), "--as", "review-tool/orchestrator", flag];
      execFile(process.execPath, argv, { cwd: repo, env: env(), timeout: 30_000 }, (error, stdout, stderr) => {
        try {
          assert.equal(error, null, `${verb} ${flag}: ${stderr}`);
          assert.match(stdout, new RegExp(`^usage: .+ ${verb}\\b`), `${verb} ${flag}`);
          assert.equal(stderr, "", `${verb} ${flag}`);
          done();
        } catch (e) {
          failed(e);
        }
      });
    });
  // four at a time: one process each
  for (let i = 0; i < asked.length; i += 4) await Promise.all(asked.slice(i, i + 4).map(ask));
  assert.equal(run("thread", "--run", String(id), "--json").stdout, before);
});

// SL12: subscriptions (D59) and seats added mid-run (D60)
test("seat add adds a seat mid-run that can be joined; a duplicate id and a closed run exit 1", () => {
  const id = openRun();
  const a = run("seat", "add", "S7", "--run", String(id), "--role", "worker", "--blockers", "S3", "--as", "review-tool/orchestrator");
  assert.equal(a.status, 0, a.stderr);
  assert.match(a.stdout, /^S7 added$/m);
  const j = run("join", "--run", String(id), "--seat", "S7", "--doing", "late");
  assert.equal(j.status, 0, j.stderr);
  const dup = run("seat", "add", "S7", "--run", String(id), "--role", "worker", "--as", "review-tool/orchestrator");
  assert.equal(dup.status, 1);
  assert.match(dup.stderr, /already in run/);
  run("close", "--run", String(id), "--confirm", "--as", "review-tool/orchestrator");
  const closed = run("seat", "add", "S8", "--run", String(id), "--role", "x", "--as", "review-tool/orchestrator");
  assert.equal(closed.status, 1);
  assert.match(closed.stderr, /is closed/);
});

test("a mention naming nobody is told to its author, closest names offered; the message is unchanged (D63)", () => {
  const id = String(openRun());
  const s3 = JSON.parse(run("join", "--run", id, "--seat", "S3", "--doing", "the page", "--json").stdout);
  const nick = s3.nick.replace(/\s+/g, "");
  const r = run("post", "@S4 and @S3 and @orchestrator and @swarm and @RT and @all: the header", "--as", "review-tool/S3");
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.split("\n");
  assert.match(lines[0], /^#\d+/);
  assert.equal(lines[1], `@S4 matched nobody on the board: did you mean @review-tool/S3 or @${nick}, @review-tool/orchestrator?`);
  // @all names nobody now (D3): told so, @swarm offered
  assert.equal(lines[2], "@all matched nobody on the board: did you mean @swarm?");
  for (const fine of ["@S3", "@orchestrator", "@swarm", "@RT"]) assert.ok(!r.stdout.includes(`${fine} matched`), r.stdout);
  // a two-letter token naming no open run's code: the open codes offered
  const code = run("post", "@ZZ the header", "--as", "review-tool/S3");
  assert.match(code.stdout, /^@ZZ matched nobody on the board: did you mean @RT\?$/m);
  assert.equal(storedBody(seqOf(r.stdout))!.includes("@S4 and @S3"), true);
  const agreed = run("agree", "@Nobody owns it", "--as", "review-tool/S3", "--json");
  assert.equal(agreed.status, 0, agreed.stderr);
  assert.equal(JSON.parse(agreed.stdout).unmatched[0].startsWith("@Nobody matched nobody on the board"), true);
  const clean = JSON.parse(run("post", `@${nick} fine`, "--as", "review-tool/S3", "--json").stdout);
  assert.equal(clean.unmatched, undefined);
});

test("a mention of a declared seat not joined yet is not 'matched nobody': it waits and is read at the seat's join (G1)", () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S3", "--doing", "the page");
  const r = run("post", "@S5 the header is yours", "--as", "review-tool/S3");
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!r.stdout.includes("matched nobody"), r.stdout);
  assert.match(r.stdout, /^@S5 has not joined yet: the post waits for it, read at its join$/m);
  // S1: shown at the join itself, and delivered there
  const joined = run("join", "--run", id, "--seat", "S5", "--doing", "joining").stdout;
  assert.ok(joined.includes("@S5 the header is yours"), joined);
  assert.ok(!run("wait", "--mentions", "--timeout", "200", "--as", "review-tool/S5").stdout.includes("@S5 the header is yours"));
});

test("roster --json and status --json give each member's worktree, null for a seat (D64)", () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S3", "--doing", "the page");
  const roster = JSON.parse(run("roster", "--json").stdout).roster as { name: string; worktree: string | null }[];
  const s3 = roster.find((m) => m.name === "review-tool/S3")!;
  // joined from the repository's checkout: the board names its worktree beside the repository's git data, made at its first claim (G20)
  const fold = (s: string) => path.resolve(s).toLowerCase();
  assert.ok(s3.worktree && fold(s3.worktree) === fold(path.join(fs.realpathSync.native(path.join(repo, ".git")), "swarm", "worktrees", String(id), "S3")), String(s3.worktree));
  const seat = openBrainstorm();
  assert.equal(joinSeat(seat, "skeptic").status, 0);
  const open = JSON.parse(run("status", "--json").stdout).open as { run: number; members: { name: string; worktree: string | null }[] }[];
  assert.ok(open.find((r) => r.run === Number(id))!.members.some((m) => m.name === "review-tool/S3" && m.worktree !== null));
  assert.ok(open.find((r) => r.run === seat)!.members.filter((m) => m.name.endsWith("/skeptic")).every((m) => m.worktree === null));
});

test("phase opens a phase: prints its seq, then the listener and the next phase to open, never an end; end is a name like any; a seat exits 1", () => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const id = Number(run("open", "--kind", "brainstorm", "--group", "idea", "--title", "An idea", "--seats", seats).stdout.split("\n")[0]);
  const first = JSON.parse(SEATS)[0].id as string;
  assert.equal(run("join", "--run", String(id), "--seat", first, "--doing", "x").status, 0);
  // one call opens it; the phases to weigh for the next one come after, never asked before
  const r = run("phase", "diverge", "every", "idea", "--as", "idea/orchestrator");
  assert.equal(r.status, 0, r.stderr);
  const [seq, brief, optIns, next] = r.stdout.trim().split("\n");
  assert.match(optIns, /^the next one is whatever the person or the work asks for, under a name you choose; often useful: prototype .*architecture .*verify .*reflect .*simplify /);
  assert.match(seq, /^#\d+$/);
  // the person hears of every phase in the session they talk to (rule 10)
  assert.equal(brief, "brief the person: the list of what is done since the session began, one short phrase each, then what comes next");
  assert.match(next, /wait --mentions --as idea\/orchestrator.*open the next phase: .* phase <name> "<text>" --as idea\/orchestrator/);
  assert.match(next, new RegExp(`close --run ${id}`));
  assert.doesNotMatch(next, /end(s|ing)? (a|the|one) phase/);
  // --confirm, an earlier release's second step, is still accepted
  const named = run("phase", "--confirm", "end", "the board is written", "--as", "idea/orchestrator");
  assert.equal(named.status, 0, named.stderr);
  assert.match(named.stdout, /phase end is open/);
  const refused = run("phase", "--confirm", "x", "y", "--as", `idea/${first}`);
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /only the orchestrator opens a phase/);
  const help = run("--help").stdout;
  assert.match(help, /^ {2}phase {3}<name> <text> \| --file <path> \[--for <seat>,…\] \[--watch <seat>,…\] \[--as <member>\] +# opens phase <name>; the current phase ends with it/m);
  assert.match(help, /^ {2}done {4}<phase> \[--as <member>\]/m);
  assert.doesNotMatch(help, /phase end /);
  // no list of phases is fixed: a name nobody declared opens like any other, and is listed in its turn
  const free = run("phase", "tidy-export", "what the person asked for next", "--as", "idea/orchestrator");
  assert.equal(free.status, 0, free.stderr);
  assert.match(run("phases", "--run", String(id)).stdout, /diverge[\s\S]*tidy-export/);
});

test("done: a member's done is counted, roster and status show n/m done, the last done tells the orchestrator every member is done; the answer says it owes nothing: end the turn", () => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const id = Number(run("open", "--kind", "brainstorm", "--group", "idea", "--title", "An idea", "--seats", seats).stdout.split("\n")[0]);
  const [a, b] = (JSON.parse(SEATS) as { id: string }[]).map((s) => s.id);
  for (const s of [a, b]) assert.equal(run("join", "--run", String(id), "--seat", s, "--doing", "x").status, 0);
  const none = run("done", "diverge", "--as", `idea/${a}`);
  assert.equal(none.status, 0, "no phase open yet: nothing to mark, no error");
  assert.match(none.stdout, /no phase is open: nothing to mark/);
  run("phase", "--confirm", "diverge", "every idea", "--as", "idea/orchestrator");
  run("wait", "--mentions", "--timeout", "200", "--as", "idea/orchestrator");
  const wrong = run("done", "converge", "--as", `idea/${a}`);
  assert.equal(wrong.status, 1);
  assert.match(wrong.stderr, /the current phase is diverge/);
  const first = run("done", "diverge", "--as", `idea/${a}`);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /^done diverge: 1\/2 done$/m);
  assert.match(first.stdout, /you owe nothing now: end your turn with your report, without end/);
  assert.match(run("roster").stdout, new RegExp(`^run ${id} {2}An idea {2}phase diverge: every idea {2}1/2 done$`, "m"));
  assert.match(run("status").stdout, /phase diverge: every idea {2}1\/2 done/);
  const told = run("wait", "--mentions", "--timeout", "200", "--as", "idea/orchestrator").stdout;
  assert.match(told, /done diverge \(1\/2\)/);
  assert.doesNotMatch(told, /all done/);
  const last = JSON.parse(run("done", "diverge", "--as", `idea/${b}`, "--json").stdout);
  assert.deepEqual([last.done, last.of, last.all], [2, 2, true]);
  const all = run("wait", "--mentions", "--timeout", "200", "--as", "idea/orchestrator").stdout;
  assert.match(all, /all done diverge: every member is done \(2\/2\)/);
  assert.match(all, /open the next phase: .* phase <name> "<text>" --as idea\/orchestrator/);
  assert.equal(JSON.parse(run("status", "--json").stdout).open[0].progress.done, 2);
  assert.equal(run("done", "diverge", "--as", "idea/orchestrator").status, 1);
});

test("end on an ended member exits 0 and says nothing; on a closed run it prints the summary prompt the closed line promised, never a link line (S62)", () => {
  const id = openRun();
  assert.equal(run("join", "--run", String(id), "--seat", "S3", "--doing", "x").status, 0);
  assert.equal(run("end", "--seat", "S3", "--as", "review-tool/orchestrator").status, 0);
  const again = run("end", "--seat", "S3", "--as", "review-tool/orchestrator");
  assert.deepEqual([again.status, again.stdout, again.stderr], [0, "", ""]);
  assert.equal(run("join", "--run", String(id), "--seat", "S5", "--doing", "x").status, 0);
  run("close", "--run", String(id), "--confirm", "--as", "review-tool/orchestrator");
  const closed = run("end", "--as", "review-tool/S5");
  assert.deepEqual([closed.status, closed.stdout, closed.stderr], [0, `run ${id} closed: review-tool/S5 ended; return your summary now (your link and listener background tasks end on their own, and their end notices are not news)\n`, ""]);
  assert.doesNotMatch(closed.stdout + closed.stderr, /start your link now/);
});

test("once its run is closed, a member's wait, roster, post and done answer the one closed line, exit 0, and write nothing", () => {
  const id = openBrainstorm();
  assert.equal(joinSeat(id, "architect").status, 0);
  run("post", "a thought", "--as", "idea/architect");
  run("close", "--run", String(id), "--confirm", "--as", "idea/orchestrator");
  const line = new RegExp(`^run ${id} closed: run end and return your summary: node .* end --as idea/architect; your link and listener background tasks end on their own now, and their end notices are not news$`);
  const calls = [
    ["wait", "--mentions", "--timeout", "5000"],
    ["wait", "--timeout", "5000"],
    ["roster"],
    ["post", "still here?"],
    ["agree", "terms"],
    ["done", "diverge"],
  ];
  for (const argv of calls) {
    const r = run(...argv, "--as", "idea/architect");
    assert.equal(r.status, 0, `${argv[0]}: ${r.stderr}`);
    assert.match(r.stdout.trimEnd(), line, argv.join(" "));
    assert.equal(r.stdout.trimEnd().split("\n").length, 1, argv.join(" "));
  }
  const json = JSON.parse(run("wait", "--mentions", "--timeout", "200", "--as", "idea/architect", "--json").stdout);
  assert.deepEqual([json.closed, json.run], [true, id]);
});

test("a wait pending when its run closes returns the closed line, exit 0", async () => {
  const id = openBrainstorm();
  assert.equal(joinSeat(id, "architect").status, 0);
  run("wait", "--mentions", "--timeout", "200", "--as", "idea/architect");
  const child = spawn(process.execPath, [CLI, "wait", "--mentions", "--as", "idea/architect", "--timeout", "15000"], { cwd: repo, env: env() });
  let out = "";
  child.stdout.on("data", (b) => (out += b));
  const exited = new Promise<number | null>((resolve) => child.on("exit", resolve));
  await new Promise((r) => setTimeout(r, 1500)); // the child is up and listening
  run("close", "--run", String(id), "--confirm", "--as", "idea/orchestrator");
  assert.equal(await exited, 0);
  assert.match(out.trimEnd(), new RegExp(`^run ${id} closed: run end and return your summary: node .* end --as idea/architect; your link and listener background tasks end on their own now, and their end notices are not news$`));
});

test("how a member listens: a seat's wait re-arms in the foreground, the orchestrator's and a member's in the background", () => {
  const id = openBrainstorm();
  assert.equal(joinSeat(id, "architect").status, 0);
  run("wait", "--mentions", "--timeout", "200", "--as", "idea/architect");
  run("wait", "--mentions", "--timeout", "200", "--as", "idea/orchestrator");
  run("post", "@architect a question", "--as", "idea/orchestrator");
  const seat = run("wait", "--mentions", "--as", "idea/architect", "--timeout", "3000").stdout;
  assert.match(seat, /^wait again, in the foreground \(it holds 150 s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty\): node .* wait --mentions --as idea\/architect/);
  assert.doesNotMatch(seat, /background/);
  run("post", "@orchestrator an answer", "--as", "idea/architect");
  const orch = run("wait", "--mentions", "--as", "idea/orchestrator", "--timeout", "3000").stdout;
  assert.match(orch, /start this listener again, in the background: node .* wait --mentions --as idea\/orchestrator/);
  const planRun = String(openRun());
  // S15: a task unread, so the worker's join ends on the background listener
  run("post", "@S3 your task", "--as", "review-tool/orchestrator");
  const member = run("join", "--run", planRun, "--seat", "S3", "--doing", "x").stdout.trimEnd().split("\n");
  assert.match(member.at(-1)!, /^start your listener now, in the background/);
});

test("the seats file's transcript is refused as unknown, and the help names none (D24)", () => {
  const named = path.join(toolRoot, "named.json");
  fs.writeFileSync(named, JSON.stringify([{ id: "a", blockers: [], transcript: "t.jsonl" }]));
  const fielded = run("open", "--kind", "brainstorm", "--group", "idea", "--title", "I", "--seats", named);
  assert.equal(fielded.status, 1);
  assert.match(fielded.stderr, /unknown field transcript in a/);
  for (const help of [run("--help").stdout, run("--help", "code").stdout]) assert.doesNotMatch(help, /transcript/);
});

test("open starts no poller process, and the hidden poll verb is gone (US6, D13)", () => {
  const seats = path.join(toolRoot, "seats.json");
  fs.writeFileSync(seats, SEATS);
  const live = { ...env(), SWARM_NO_POLLER: "0" };
  const opened = spawnSync(process.execPath, [CLI, "open", "--kind", "brainstorm", "--group", "idea", "--title", "I", "--seats", seats], { cwd: repo, encoding: "utf8", env: live });
  assert.equal(opened.status, 0, opened.stderr);
  const id = Number(opened.stdout.split("\n")[0]);
  assert.ok(!fs.readdirSync(toolRoot).some((f) => f.startsWith("swarm-poll-")), "no poller pid file");
  const poll = spawnSync(process.execPath, [CLI, "poll", "--run", String(id)], { cwd: repo, encoding: "utf8", env: live, timeout: 20000 });
  assert.notEqual(poll.status, 0, "poll is no verb");
});

test("tell reaches a run's orchestrator from a session with no seat; an unknown run and an empty message are refused", () => {
  openBrainstorm();
  const id = (JSON.parse(run("status", "--json").stdout).open as { run: number }[])[0].run;
  const told = run("tell", "--run", String(id), "the person wants it in French", "--json");
  assert.equal(told.status, 0, told.stderr);
  const out = JSON.parse(told.stdout) as { to: string; seq: number; next: string };
  assert.equal(out.to, "idea/orchestrator");
  assert.ok(out.next);
  const heard = run("wait", "--mentions", "--as", "idea/orchestrator", "--timeout", "3000");
  assert.match(heard.stdout, /session \(event\)/);
  assert.match(heard.stdout, /the person wants it in French/);
  const none = run("tell", "--run", "999", "x");
  assert.equal(none.status, 1);
  assert.match(none.stderr, /run 999 is not open/);
  assert.match(run("tell", "--run", String(id)).stderr, /nothing to say/);
});
