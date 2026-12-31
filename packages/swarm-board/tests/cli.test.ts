// The CLI's verbs, part 1 of 3: apart so they run side by side. In one file they pass the 10 min a test file has on a slow runner.
import { SKILL_HOME } from "./fixtures/skill-home.ts";
import { test } from "node:test";
import { openRawStore } from "./fixtures/raw-store.ts";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { openBoard } from "../src/board/board.ts";
import { codeVerbs } from "../src/packs/code/calls.ts";
import { CLI, toolRoot, repo, env, runIn, run, git, SLICES, openRun, fakeAiview, aiviewCalls, boardRepos, openWith, LISTEN, START_LINK, lock } from "./fixtures/cli.ts";

test("no verb prints usage and exits 1", () => {
  const r = run();
  assert.equal(r.status, 1);
  // V1: the usage names the real invocation
  assert.match(r.stderr, /^usage: (SWARMSTORM_HOME=[^ ]+ )?node [^ ]+ <verb>/);
});

test("open then join prints the roster", () => {
  const id = openRun();
  assert.ok(id > 0);
  const r = run("join", "--run", String(id), "--seat", "S3", "--doing", "the page", "--file", "src/page.ts", "--file", "src/a.ts");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /you are review-tool\/S3/);
  // spec §7: declared files are no claims; the member holds what its worktree changes, read by its link
  assert.match(r.stdout, /review-tool\/S3 {2}run \d+ {2}working {2}context unknown {2}doing: the page\n/);
  assert.match(r.stdout, /review-tool\/orchestrator/);
});

test("open adds the run's repository to the project's board page and prints the run's scoped link (board-split D41); no document is written", () => {
  const { launcher, log, boards } = fakeAiview();
  const r = openWith(launcher);
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout) as { url: string; repo: string; run: number };
  assert.equal(out.url, `http://localhost:4321/#board&repo=p&run=${out.run}`);
  assert.deepEqual(boardRepos(boards), [out.repo]);
  const calls = aiviewCalls(log);
  assert.deepEqual(calls.find((c) => c[0] === "board"), ["board", "--repo", out.repo, "--project", "p", "--json"]);
  assert.equal(calls.some((c) => c[0] === "open" || c[0] === "path"), false);
});

test("a second repository joins the same board once; reopening either adds nothing", () => {
  const { launcher, boards } = fakeAiview();
  const first = JSON.parse(openWith(launcher).stdout) as { url: string; repo: string };
  const other = path.join(toolRoot, "other");
  fs.mkdirSync(other);
  git(other, "init", "-q");
  git(other, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "root");
  const r = openWith(launcher, other);
  assert.equal(r.status, 0, r.stderr);
  const second = JSON.parse(r.stdout) as { url: string; repo: string };
  assert.notEqual(second.repo, first.repo);
  // one board: the two runs' URLs differ by their run alone (D41)
  assert.equal(second.url.replace(/&run=\d+$/, ""), first.url.replace(/&run=\d+$/, ""));
  assert.equal(openWith(launcher, other).status, 0);
  assert.equal(openWith(launcher).status, 0);
  assert.deepEqual(boardRepos(boards), [first.repo, second.repo]);
});

test("open with aiview but no project for the repository refuses, opens no run, and says how to declare it", async () => {
  const { launcher, boards } = fakeAiview();
  const noProject = path.join(toolRoot, "no-project.mjs");
  fs.writeFileSync(noProject, fs.readFileSync(launcher, "utf8").replace('JSON.stringify({ cwdProject: "p" })', 'JSON.stringify({ cwdProject: null })'));
  const r = openWith(noProject);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /no aiview project covers .*so the run's board would show nowhere/);
  assert.match(r.stderr, /project add <slug> --path /);
  assert.doesNotMatch(r.stderr, /known:/); // the stand-in lists no project
  // another checkout of a project already there: its name is given, and what the command does with it
  fs.writeFileSync(noProject, fs.readFileSync(noProject, "utf8").replace('else if (verb === "board")', 'else if (verb === "project") console.log(JSON.stringify([{ slug: "shop", paths: [] }, { slug: "blog", paths: [] }]));\nelse if (verb === "board")'));
  assert.match(openWith(noProject).stderr, /^known: shop, blog; for another checkout of one of these, give its name as <slug>: this folder is added/m);
  assert.equal(r.stdout.trim(), "");
  assert.deepEqual(boardRepos(boards), []);
});

test("open without aiview opens the run and exits 0, printing no URL and saying the board is read in aiview once installed (D13)", async () => {
  const r = openWith(path.join(toolRoot, "none.mjs"));
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout) as { run: number; url: string | null };
  assert.equal(out.url, null);
  assert.match(r.stderr, /aiview not found: the run is open; its board is read in aiview once aiview is installed/);
  assert.doesNotMatch(r.stderr + r.stdout, /https?:\/\//);
  const slices = path.join(toolRoot, "s.json");
  const text = runIn(repo, "open", "--plan", "other", "--title", "T", "--seats", slices);
  assert.equal(text.status, 0, text.stderr);
  // idea 3, F10: the run id, the link line, how each seat joins (V-16), the checked-out target's detach (V-20), then the orchestrators board's registration, then the next step, last
  assert.match(
    text.stdout,
    /^\d+\nstart your link now, [^\n]* link --run \d+ --as other\/orchestrator\neach seat joins [^\n]*\n[^\n]* is checked out at [^\n]*switch --detach\nregister on the project's orchestrators board[^\n]*\nnext: no protocol[^\n]*\n$/,
    "the run id, the link line, the seats' join, the detach, the next step",
  );
  const board = await openBoard(path.join(toolRoot, "swarm.sqlite"));
  try {
    assert.deepEqual(board.runs().map((x) => x.id).sort(), [out.run, Number(text.stdout.split("\n")[0])].sort());
  } finally {
    board.close();
  }
  assert.equal(fs.existsSync(path.join(toolRoot, "swarm.pid")), false, "no server started");
  assert.equal(fs.existsSync(path.join(toolRoot, "swarm.port")), false, "no server started");
});

test("the roster shows a member's funny name beside it; open keeps the links (D43, D44)", async () => {
  const slices = path.join(toolRoot, "linked.json");
  fs.writeFileSync(slices, JSON.stringify([{ id: "S3", blockers: [], link: "http://localhost:4321/d/7" }]));
  const opened = run("open", "--plan", "review-tool", "--title", "A plan", "--seats", slices, "--link", "http://localhost:4321/d/6", "--json");
  assert.equal(opened.status, 0, opened.stderr);
  const id = String(JSON.parse(opened.stdout).run);
  const joined = JSON.parse(run("join", "--run", id, "--seat", "S3", "--doing", "the page", "--json").stdout);
  assert.match(joined.nick, /^[A-Z][a-z]+ [A-Z][a-z]+$/);
  const roster = run("roster").stdout;
  assert.ok(roster.includes(`${joined.nick} · review-tool/S3  run ${id}`), roster);
  assert.match(roster, /^review-tool\/orchestrator {2}run/m);
  const board = await openBoard(path.join(toolRoot, "swarm.sqlite"));
  try {
    const r = board.runs()[0];
    assert.deepEqual([r.link, r.seats[0].link], ["http://localhost:4321/d/6", "http://localhost:4321/d/7"]);
  } finally {
    board.close();
  }
});

test("status --json lists each open run with its kind; the text names the kind (D58)", () => {
  const id = openRun();
  const s = JSON.parse(run("status", "--json").stdout);
  assert.equal(s.runs, 1);
  const nick = s.open[0]?.members[0]?.nick as string;
  assert.match(nick, /^[A-Z][a-z]+ [A-Z][a-z]+$/, "the orchestrator's funny name, given at open (D17)");
  assert.deepEqual(s.open, [{ run: id, kind: "plan", protocol: null, authority: [], group: "review-tool", title: "A plan", phase: null, progress: null, members: [{ name: "review-tool/orchestrator", nick, worktree: null, state: "working", activity: null, progressAt: s.open[0].members[0].progressAt, aliveAt: null, context: null, files: [], unmerged: null }], lastActivity: s.open[0].lastActivity }]);
  assert.match(run("status").stdout, new RegExp(`run ${id}  plan  review-tool  A plan`));
});

test("--json on every verb parses", () => {
  const slices = path.join(toolRoot, "s.json");
  fs.writeFileSync(slices, SLICES);
  const opened = JSON.parse(run("open", "--plan", "review-tool", "--title", "T", "--seats", slices, "--json").stdout);
  assert.deepEqual(Object.keys(opened).sort(), ["group", "kind", "link", "next", "orchestrators", "plan", "repo", "run", "url"]);
  const id = String(opened.run);
  const as = ["--as", "review-tool/S3"];
  const verbs: string[][] = [
    ["join", "--run", id, "--seat", "S3", "--doing", "x"],
    ["join", "--run", id, "--seat", "S5", "--doing", "y"],
    ["doing", ...as, "still x"],
    ["post", ...as, "@S5 hello"],
    ["agree", ...as, "@S5 I go first", "--about", "src/a.ts"],
    ["wait", "--mentions", "--timeout", "200", "--as", "review-tool/S5"],
    ["wait", "--as", "review-tool/S5", "--timeout", "50"],
    ["roster"],
    ["seat", "add", "S9", "--run", id, "--as", "review-tool/orchestrator"],
    ["status"],
    ["end", "--seat", "S3", "--as", "review-tool/orchestrator"],
    ["close", "--run", id, "--confirm", "--as", "review-tool/orchestrator"],
  ];
  for (const argv of verbs) {
    const r = run(...argv, "--json");
    assert.equal(r.status, 0, `${argv[0]}: ${r.stderr}`);
    assert.doesNotThrow(() => JSON.parse(r.stdout), `${argv[0]} printed ${r.stdout}`);
  }
});

test("an unknown run or member is one line naming it, exit 1", () => {
  const r1 = run("join", "--run", "7", "--seat", "S3", "--doing", "x");
  assert.equal(r1.status, 1);
  assert.match(r1.stderr, /unknown run 7/);
  const r2 = run("post", "--as", "nope/S1", "hi");
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /unknown member nope\/S1/);
});

test("wait in a child process wakes on a post from another", async () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S3", "--doing", "x");
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  run("wait", "--mentions", "--timeout", "200", "--as", "review-tool/S5");

  const child = spawn(process.execPath, [CLI, "wait", "--as", "review-tool/S5", "--timeout", "15000"], { cwd: repo, env: env() });
  let out = "";
  child.stdout.on("data", (b) => (out += b));
  const exited = new Promise<number | null>((resolve) => child.on("exit", resolve));
  await new Promise((r) => setTimeout(r, 1500)); // the child is up and watching
  const posted = run("post", "--as", "review-tool/S3", "@S5 your turn");
  assert.equal(posted.status, 0, posted.stderr);
  const t0 = Date.now();
  const code = await exited;
  assert.equal(code, 0);
  assert.match(out, /review-tool\/S3[^\n]*\n@S5 your turn/);
  assert.ok(Date.now() - t0 < 5000, "wait did not wake on the post");
});

test("wait prints, before the message, the line that re-arms it with the exact command, --as included", () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S3", "--doing", "x");
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  run("wait", "--mentions", "--timeout", "200", "--as", "review-tool/S5");
  run("post", "--as", "review-tool/S3", "@S5 your turn");
  const r = run("wait", "--as", "review-tool/S5", "--mentions", "--timeout", "5000");
  assert.equal(r.status, 0, r.stderr);
  const [hint, ...message] = r.stdout.trimEnd().split("\n");
  const script = CLI.replace(/\\/g, "/");
  assert.equal(
    hint,
    `you received a new message: before reading it, start this listener again, in the background while you work, in the foreground when you are waiting (it holds 150 s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty): node ${script} wait --mentions --as review-tool/S5 --timeout 150000`,
  );
  assert.match(message.join("\n"), /review-tool\/S3[^\n]*\n@S5 your turn/);
  // the command it names runs as written: nothing more for S5, so it times out; idea 2 (B7): the empty return prints the
  // line to run again, always at the foreground --timeout 150000 whatever the caller gave (v1-c)
  const again = run("wait", "--as", "review-tool/S5", "--mentions", "--timeout", "50");
  assert.equal(again.status, 0, again.stderr);
  assert.equal(again.stdout, `nothing yet; wait, in the foreground (it holds 150 s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty): node ${script} wait --mentions --as review-tool/S5 --timeout 150000\n`);
});

test("join prints the link line, then the line that starts the listener, the exact command with --as, last; --json carries them as link then next (D61, D32, swarm-relay D33)", () => {
  const id = String(openRun());
  // S15: a worker with a task unread is working, so its join ends on the background listener
  run("post", "@S5 your task", "--as", "review-tool/orchestrator");
  run("post", "@S3 your task", "--as", "review-tool/orchestrator");
  const r = run("join", "--run", id, "--seat", "S5", "--doing", "y");
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.trimEnd().split("\n");
  // the agent starts its link before a wait could block it
  assert.equal(lines.at(-2), START_LINK("review-tool/S5", id));
  assert.equal(lines.at(-1), LISTEN("review-tool/S5"));
  assert.equal(lines.filter((l) => l.startsWith("start your listener")).length, 1);
  const json = JSON.parse(run("join", "--run", id, "--seat", "S3", "--doing", "x", "--json").stdout);
  assert.equal(json.next, LISTEN("review-tool/S3"));
  assert.equal(json.link, START_LINK("review-tool/S3", id));
  const keys = Object.keys(json);
  assert.ok(keys.indexOf("link") < keys.indexOf("next"), keys.join(","));
});

test("D52 (U-F18): status and roster name the merge lock's holder and since", () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S3", "--doing", "x");
  lock(["--as", "review-tool/S3"]);
  const listed = JSON.parse(run("status", "--json").stdout) as { mergeLocks: { holder: string; since: string }[] };
  assert.deepEqual(listed.mergeLocks.map((m) => m.holder), ["review-tool/S3"]);
  assert.match(run("status").stdout, /^lock    merge lock of .+  held by review-tool\/S3 since /m);
  // U-F18: the roster's one listing of locks carries it too
  const roster = JSON.parse(run("roster", "--json").stdout) as { locks: { name: string; member: string }[] };
  assert.deepEqual(roster.locks.map((l) => [l.name, l.member]), [["merge", "review-tool/S3"]]);
  assert.match(run("roster").stdout, /^lock merge lock of .+  held by review-tool\/S3 since /m);
});

test("merged ends, for each merged path another member changes now, on the line that tells them; --json carries the lines as tell (D63)", async () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S3", "--doing", "x");
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  const s3 = ["--as", "review-tool/S3"];
  const s5 = ["--as", "review-tool/S5"];
  // spec §7: the holdings as each link would send its worktree's changes: S3 changed src/held.ts, then only src/holds.ts: it holds that one alone
  const holdings = await openBoard(path.join(toolRoot, "swarm.sqlite"));
  try {
    const member = (name: string) => holdings.participant(name)!;
    codeVerbs(holdings).changes(member("review-tool/S3"), ["src/held.ts", "src/holds.ts"]);
    codeVerbs(holdings).changes(member("review-tool/S3"), ["src/holds.ts"]);
    codeVerbs(holdings).changes(member("review-tool/S5"), ["src/mine.ts"]);
  } finally {
    holdings.close();
  }
  void s3;
  void s5;

  const TELL = (f: string): string =>
    `if you resolved a conflict in ${f}, tell them: swarm post "@review-tool/${f === "src/mine.ts" ? "S5" : "S3"} I resolved ${f}: <how>" --about ${f}`;
  // the orchestrator merges past the lock: no grant, so no rebase read, and every sharer is told (D33); the files of
  // its merge are the commit's own change, read from git
  const commit = (...names: string[]): string => {
    for (const f of names) fs.appendFileSync(path.join(repo, "src", `${f}.ts`), "// changed\n");
    git(repo, "add", ".");
    git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", names.join(" "));
    return spawnSync("git", ["rev-parse", "HEAD"], { cwd: repo, encoding: "utf8" }).stdout.trim();
  };
  const orch = ["--as", "review-tool/orchestrator", "--unlocked", "test"];
  const all = commit("held", "holds", "mine", "nobody");
  const r = run("merged", "--report", "-", ...orch, all);
  assert.equal(r.status, 0, r.stderr);
  // the board's worktree line follows (worktrees.test.ts)
  const said = r.stdout.trimEnd().split("\n").filter((l) => !l.startsWith("worktree ") && !l.startsWith("start your link"));
  assert.deepEqual(said, [`merged ${all}: lock released`, TELL("src/holds.ts"), TELL("src/mine.ts")]);

  // a typed --files is read and ignored: the commit says what it changed
  const j = JSON.parse(run("merged", "--report", "-", ...orch, commit("holds"), "--files", "src/mine.ts", "--json").stdout);
  assert.deepEqual(j.files, ["src/holds.ts"]);
  assert.deepEqual(j.tell, [TELL("src/holds.ts")]);

  // a path nobody else held: the merge line alone
  const lone = commit("nobody");
  assert.equal(run("merged", "--report", "-", ...orch, lone).stdout.split("\n")[0], `merged ${lone}: lock released`);
});

test("merged carries the worker's report: refused without --report, naming it and `-`; posts @orchestrator merged <sha>: <report>; `-` posts nothing", () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  const s5 = ["--as", "review-tool/S5"];
  const orch = ["--as", "review-tool/orchestrator"];
  run("wait", "--mentions", "--timeout", "200", ...orch);
  // V1: merged takes only a sha git knows on the branch: the repository's HEAD, trunk once locked, stands in for the merge
  const sha = spawnSync("git", ["rev-parse", "--short", "HEAD"], { cwd: repo, encoding: "utf8" }).stdout.trim();
  const bare = run("merged", ...s5, sha);
  assert.notEqual(bare.status, 0);
  assert.match(bare.stderr, /--report "<what you did>".*--report - merges silently/);
  lock(s5);
  const r = run("merged", ...s5, sha, "--report", "T1 done, tests green", "--json");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(typeof JSON.parse(r.stdout).reported, "number");
  const heard = run("wait", "--mentions", "--timeout", "200", ...orch).stdout;
  assert.match(heard, new RegExp(`^@orchestrator merged ${sha}: T1 done, tests green$`, "m"));
  lock(s5);
  assert.equal(run("merged", ...s5, sha, "--report", "-").stdout.split("\n")[0], `merged ${sha}: lock released`);
  assert.equal(new RegExp(`@orchestrator merged ${sha}`).test(run("wait", "--mentions", "--timeout", "200", ...orch).stdout), false, "a silent merge posts no report");
});

test("merged on a code run is refused without the merge lock, naming merge-lock; --unlocked is the orchestrator's alone, its why posted in the run", () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  const s5 = ["--as", "review-tool/S5"];
  const orch = ["--as", "review-tool/orchestrator"];
  const bare = run("merged", ...s5, "abc123", "--report", "-");
  assert.equal(bare.status, 1);
  assert.match(bare.stderr, /you do not hold the merge lock; run .* merge-lock --onto \S+ --as review-tool\/S5 first/); // F3: the run's own branch, never a placeholder
  const worker = run("merged", ...s5, "abc123", "--report", "-", "--unlocked", "hurry");
  assert.match(worker.stderr, /--unlocked is the orchestrator's alone/);
  const r = run("merged", ...orch, "abc123", "--report", "-", "--unlocked", "the lock holder died mid-merge");
  assert.equal(r.status, 0, r.stderr);
  const db = openRawStore(path.join(toolRoot, "swarm.sqlite"), { readOnly: true });
  const bodies = (db.prepare("SELECT body FROM messages").all() as { body: string }[]).map((m) => m.body).join(" ");
  db.close();
  assert.match(bodies, /merged abc123 without the merge lock: the lock holder died mid-merge/);
});

test("post and doing end on the listener line while no listener is pending, and not while one is (D61)", async () => {
  const id = String(openRun());
  run("phase", "--confirm", "build", "build it", "--as", "review-tool/orchestrator"); // board-fixes#D3: owing, so the listener line
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  const as = ["--as", "review-tool/S5"];
  const unheard = [run("post", ...as, "hello"), run("doing", ...as, "the page")];
  for (const r of unheard) {
    assert.equal(r.status, 0, r.stderr);
    const lines = r.stdout.trimEnd().split("\n");
    assert.equal(lines.at(-1), LISTEN("review-tool/S5"), r.stdout);
    assert.equal(lines.length, 2, r.stdout); // the verb's own line, then the listener line, once
  }
  assert.equal(JSON.parse(run("post", ...as, "again", "--json").stdout).next, LISTEN("review-tool/S5"));

  const child = spawn(process.execPath, [CLI, "wait", "--mentions", ...as, "--timeout", "15000"], { cwd: repo, env: env() });
  const exited = new Promise<number | null>((resolve) => child.on("exit", resolve));
  try {
    await new Promise((r) => setTimeout(r, 1500)); // the child is up and listening
    const posted = run("post", ...as, "hello again");
    assert.match(posted.stdout, /^#\d+\n$/);
    assert.equal(JSON.parse(run("post", ...as, "once more", "--json").stdout).next, undefined);
  } finally {
    run("end", "--seat", "S5", "--as", "review-tool/orchestrator"); // releases the child's wait
    await exited;
  }
  // ended: no line
  assert.doesNotMatch(run("doing", ...as, "nothing").stdout, /start your listener/);
});

test("a mentions-only wait in a child process sleeps through a join and wakes on a mention", async () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  run("wait", "--mentions", "--timeout", "200", "--as", "review-tool/S5");
  const child = spawn(process.execPath, [CLI, "wait", "--mentions", "--as", "review-tool/S5", "--timeout", "15000"], { cwd: repo, env: env() });
  let out = "";
  child.stdout.on("data", (b) => (out += b));
  let exitedAt = 0;
  const exited = new Promise<number | null>((resolve) =>
    child.on("exit", (c) => {
      exitedAt = Date.now();
      resolve(c);
    }),
  );
  await new Promise((r) => setTimeout(r, 1500)); // the child is up and watching
  run("join", "--run", id, "--seat", "S3", "--doing", "x"); // a roster line: not a mention
  await new Promise((r) => setTimeout(r, 800));
  assert.equal(exitedAt, 0, `a join line woke the listener: ${out}`);
  run("post", "--as", "review-tool/S3", "@S5 your turn");
  assert.equal(await exited, 0);
  assert.match(out, /^you received a new message: before reading it, start this listener again[^\n]* \(it holds 150 s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty\): node [^\n]* wait --mentions --as review-tool\/S5 --timeout 150000\n/);
  assert.match(out, /@S5 your turn/);
  // a join is no message to the member: it neither wakes it nor rides on its wake
  assert.equal(out.split("joined:").length - 1, 0, out);
});

test("a foreground wait supersedes the background listener in another process; the listener prints so, the wait gets the mention", async () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S3", "--doing", "x");
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  run("wait", "--mentions", "--timeout", "200", "--as", "review-tool/S5");
  const start = (...argv: string[]) => {
    const child = spawn(process.execPath, [CLI, "wait", "--mentions", "--as", "review-tool/S5", "--timeout", "15000", ...argv], { cwd: repo, env: env() });
    let out = "";
    child.stdout.on("data", (b) => (out += b));
    const exited = new Promise<number | null>((resolve) => child.on("exit", resolve));
    return { exited, out: () => out };
  };
  const listener = start("--json");
  await new Promise((r) => setTimeout(r, 1500)); // the listener is up and watching
  const foreground = start();
  assert.equal(await listener.exited, 0);
  assert.deepEqual(JSON.parse(listener.out()), { full: [], superseded: true });
  run("post", "--as", "review-tool/S3", "@S5 rebase onto abc");
  assert.equal(await foreground.exited, 0);
  assert.match(foreground.out(), /^you received a new message: before reading it, start this listener again[^\n]*\n[^\n]*review-tool\/S3[^\n]*\n@S5 rebase onto abc/);
  // the human form, superseded by a short foreground wait
  const third = start();
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal(run("wait", "--as", "review-tool/S5", "--timeout", "100").status, 0);
  assert.equal(await third.exited, 0);
  assert.equal(third.out(), "superseded by a newer wait\n");
});

test("end --seat spares a fresh agent that took the seat back minutes ago, unless confirmed; the seat's first member ends at once", () => {
  const id = String(openRun());
  const as = ["--as", "review-tool/orchestrator"];
  const join = () => assert.equal(run("join", "--run", id, "--seat", "S3", "--doing", "x").status, 0);
  join();
  assert.equal(run("end", "--seat", "S3", ...as).status, 0);
  join();
  const late = run("end", "--seat", "S3", ...as);
  assert.equal(late.status, 1);
  assert.match(late.stderr, /review-tool\/S3 is not ended: an agent took the seat again \d+ s ago\. To end that one too: .* end --seat S3 --confirm --as review-tool\/orchestrator/);
  assert.equal(run("end", "--seat", "S3", "--confirm", ...as).status, 0);
});

test("end releases a member's pending wait in another process", async () => {
  const id = String(openRun());
  run("join", "--run", id, "--seat", "S5", "--doing", "y");
  const child = spawn(process.execPath, [CLI, "wait", "--mentions", "--as", "review-tool/S5", "--timeout", "15000"], { cwd: repo, env: env() });
  let out = "";
  child.stdout.on("data", (b) => (out += b));
  const exited = new Promise<number | null>((resolve) => child.on("exit", resolve));
  await new Promise((r) => setTimeout(r, 1500));
  const ended = run("end", "--seat", "S5", "--as", "review-tool/orchestrator");
  assert.equal(ended.status, 0, ended.stderr + ended.stdout);
  const t0 = Date.now();
  assert.equal(await exited, 0);
  assert.ok(Date.now() - t0 < 5000, `end did not release the wait: ${Date.now() - t0} ms after; end said ${ended.stdout}; the wait said ${out}`);
  // G26: an ended member's listener says why it stopped, never an empty answer
  assert.match(out, /you have ended in run [0-9]+: this listener stops; nothing to re-arm/);
});

test("two worktrees of one repository share one thread", () => {
  const a = path.join(toolRoot, "wt-a");
  const b = path.join(toolRoot, "wt-b");
  git(repo, "worktree", "add", "-q", "-b", "a", a);
  git(repo, "worktree", "add", "-q", "-b", "b", b);
  const id = String(openRun());

  const ja = runIn(a, "join", "--run", id, "--seat", "S3", "--doing", "x", "--json");
  const jb = runIn(b, "join", "--run", id, "--seat", "S5", "--doing", "y", "--json");
  assert.equal(ja.status, 0, ja.stderr);
  assert.deepEqual(JSON.parse(jb.stdout).roster.map((r: { name: string }) => r.name).sort(), [
    "review-tool/S3",
    "review-tool/S5",
    "review-tool/orchestrator",
  ]);
  runIn(a, "wait", "--mentions", "--timeout", "200");

  // no --as: each worktree's member is the one that joined from it (D28)
  const posted = runIn(b, "post", "@S3 from the other worktree");
  assert.equal(posted.status, 0, posted.stderr);
  const got = runIn(a, "wait", "--mentions", "--timeout", "200", "--json");
  assert.equal(got.status, 0, got.stderr);
  const d = JSON.parse(got.stdout);
  assert.equal(d.full.length, 1);
  assert.equal(d.full[0].from, "review-tool/S5");

  const rosters = [repo, a, b].map((cwd) => JSON.parse(runIn(cwd, "roster", "--json").stdout));
  assert.equal(new Set(rosters.map((r) => r.repo)).size, 1);
});

test("two runs of two plans on one repository share one thread and one roster", () => {
  const one = String(openRun("review-tool"));
  const two = String(openRun("swarm"));
  run("join", "--run", one, "--seat", "S3", "--doing", "x");
  run("join", "--run", two, "--seat", "S5", "--doing", "y");
  const roster = JSON.parse(run("roster", "--json").stdout).roster.map((r: { name: string }) => r.name);
  assert.ok(roster.includes("review-tool/S3") && roster.includes("swarm/S5"));
  run("wait", "--mentions", "--timeout", "200", "--as", "review-tool/S3");
  run("post", "--as", "swarm/S5", "@review-tool/S3 one thread");
  const d = JSON.parse(run("wait", "--mentions", "--timeout", "200", "--as", "review-tool/S3", "--json").stdout);
  assert.equal(d.full[0].body, "@review-tool/S3 one thread");
});

test("the launcher prints the build command when dist-cli is absent", () => {
  const fake = path.join(toolRoot, "tool");
  fs.mkdirSync(fake);
  const launcher = path.join(SKILL_HOME, "swarm.mjs");
  fs.copyFileSync(launcher, path.join(fake, "swarm.mjs"));
  const r = spawnSync(process.execPath, [path.join(fake, "swarm.mjs"), "status"], { encoding: "utf8", env: env() });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not built\. Run: npm install && npm run build/);
});

test("the launcher has no hook verb: the unknown-verb line, exit 1, and neither help names a hook (D58, V-48, AGENTS rule 11)", () => {
  const launcher = path.join(SKILL_HOME, "swarm.mjs");
  assert.ok(fs.existsSync(path.join(path.dirname(launcher), "dist-cli", "cli.mjs")), "build first: npm run build");
  for (const kind of ["pre", "post"]) {
    const r = spawnSync(process.execPath, [launcher, "hook", kind], { cwd: repo, input: "{}", encoding: "utf8", env: env() });
    assert.equal(r.status, 1, kind);
    assert.match(r.stderr, /^swarmstorm .+ does not know hook: a typo, or a verb newer than this CLI \(the release may not be on npm yet\)\nthe verbs it knows: [^\n]+ \((SWARMSTORM_HOME=[^ ]+ )?node [^ ]+ --help, [^\n]+ --help code\)\n?$/);
    assert.equal(r.stdout, "");
  }
  for (const help of [["--help"], ["--help", "code"]]) {
    const r = spawnSync(process.execPath, [launcher, ...help], { cwd: repo, encoding: "utf8", env: env() });
    assert.doesNotMatch(r.stdout + r.stderr, /hook/i, help.join(" "));
  }
});

// ── serve is a hidden verb (swarm-relay D6); its server is tested in server.test.ts ─────────

test("--help lists no serve: the board server is a hidden verb", () => {
  for (const help of [run("--help"), run("--help", "code")]) assert.doesNotMatch(help.stdout, /serve/);
});
