// Inside a harness session a verb waits for the agent's own link and never spawns one (swarm-relay D39): one link
// runs, the agent's; none answering, the verb goes straight to the server and ends on the line that starts it; outside
// a session the detached fallback stays (D32); a member whose only link is killed reads lost, however it still calls (D12, D36, fix2).
// Real server, real links, under a temporary data home.
import { test, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import child_process, { spawn, spawnSync, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectBoard, connectDirectBoard } from "../src/client/remote.ts";
import { openRawStore } from "./fixtures/raw-store.ts";
import { linkPipe } from "../src/link/link.ts";
import { makeRepo, type Repo } from "./fixtures/worktrees.ts";
import { endProcess, stopServerOf } from "./fixtures/server.ts";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "cli", "index.ts");
// the in-process client spawns and versions as the CLI does: from the CLI's entry (D28)
process.argv[1] = CLI;
const SESSION = "51515151-aaaa-bbbb-cccc-000000000051";
const LINK_LINE = /^start your link now, in the background \(your harness's background task\): node (\S+) (link .*)$/;

let repos: Repo[] = [];
let links: ChildProcess[] = [];
afterEach(async () => {
  mock.restoreAll();
  syncBuiltinESMExports();
  for (const l of links) if (l.exitCode === null) endProcess(l.pid);
  links = [];
  for (const r of repos) {
    stopServerOf(r.home);
    r.cleanup();
  }
  repos = [];
});

/** A run with one member, S3, joined from inside a harness session: no verb has run for it since, no link of it yet. */
function joinedInHarness(): { r: Repo; run: number; member: { name: string; run: number }; env: NodeJS.ProcessEnv; linkArgv: string[] } {
  const r = makeRepo("swarm-harness-");
  repos.push(r);
  const transcripts = path.join(r.home, "transcripts");
  fs.mkdirSync(transcripts);
  const env = { ...process.env, SWARM_ROOT: r.home, SWARMSTORM_HOME: r.home, SWARM_NO_POLLER: "1", CLAUDE_CODE_SESSION_ID: SESSION, SWARM_TRANSCRIPTS_ROOT: transcripts };
  const slices = path.join(r.home, "slices-harness.json");
  fs.writeFileSync(slices, JSON.stringify([{ id: "S3", blockers: [] }]));
  const run = Number(r.cli(r.repo, "open", "--plan", "harness-plan", "--title", "T", "--seats", slices).split(/\r?\n/)[0]);
  const joined = spawnSync(process.execPath, [CLI, "join", "--run", String(run), "--seat", "S3", "--doing", "x"], { cwd: r.wtA, encoding: "utf8", env });
  assert.equal(joined.status, 0, joined.stderr);
  const [, entry, verb] = joined.stdout.trimEnd().split(/\r?\n/).at(-2)!.match(LINK_LINE)!;
  return { r, run, member: { name: "harness-plan/S3", run }, env, linkArgv: [entry, ...verb.split(" ")] };
}

/** The real spawn, held before any test mocks it: the agent's own link is the test's spawn, never one the client made.
 *  Through the mocked one it was counted as the client's wherever the printed entry equals CLI byte for byte (Linux). */
const spawnUncounted = spawn;

/** The agent's own link, its background task. */
function startAgentLink(h: ReturnType<typeof joinedInHarness>): ChildProcess {
  const link = spawnUncounted(process.execPath, h.linkArgv, { cwd: h.r.wtA, env: h.env, stdio: "ignore" });
  links.push(link);
  return link;
}

const answers = (pipe: string): Promise<boolean> =>
  new Promise((resolve) => {
    const s = net.createConnection(pipe);
    s.once("connect", () => (s.destroy(), resolve(true)));
    s.once("error", () => resolve(false));
  });

/** Every `link` process the client spawns from here on. */
function countLinkSpawns(): string[] {
  const linksSpawned: string[] = [];
  const real = child_process.spawn;
  mock.method(child_process, "spawn", (cmd: string, argv: string[], opts: object) => {
    if (argv[argv.indexOf(CLI) + 1] === "link") linksSpawned.push(argv.join(" "));
    return real(cmd, argv, opts as never);
  });
  syncBuiltinESMExports();
  return linksSpawned;
}

test("in a harness session, join, the link started in the background, then a verb at once: one link runs, the agent's; none spawned detached (D39)", async () => {
  const h = joinedInHarness();
  const spawned = countLinkSpawns();
  const link = startAgentLink(h);
  // the verb at once, before the agent's link answers
  const b = await connectBoard({ dataRoot: h.r.home, member: h.member, harness: true });
  try {
    assert.equal(b.linkMissing, false, "the verb went through the agent's link");
    assert.equal((await b.participant(h.member.name))?.name, h.member.name);
  } finally {
    b.close();
  }
  assert.deepEqual(spawned, [], "no detached link spawned");
  // the agent's link would have exited 0 on a pipe taken by another (D37): it still runs, and answers
  assert.equal(link.exitCode, null, "the agent's link still runs");
  assert.equal(await answers(linkPipe(h.r.home, h.run, h.member.name)), true);
});

test("in a harness session with no link started, the verb answers within 10 s through the server, the link line before the listener line (D39, S29)", () => {
  const h = joinedInHarness();
  const started = Date.now();
  const r = spawnSync(process.execPath, [CLI, "doing", "the client"], { cwd: h.r.wtA, encoding: "utf8", env: h.env, timeout: 30000 });
  const took = Date.now() - started;
  assert.equal(r.status, 0, r.stderr);
  assert.ok(took < 12000, `answered in ${took} ms`); // 10 s of waiting, and a node start
  const lines = r.stdout.trimEnd().split(/\r?\n/);
  const linkAt = lines.findIndex((l) => LINK_LINE.test(l));
  assert.ok(linkAt >= 0, r.stdout);
  assert.ok(lines[linkAt].endsWith(`link --run ${h.run} --as harness-plan/S3`), lines[linkAt]);
  // S29: the link starts before the listener, as join orders them
  const listenerAt = lines.findIndex((l) => l.startsWith("start your listener now"));
  assert.ok(listenerAt === -1 || listenerAt > linkAt, r.stdout);
  // the call was made: the server has it
  assert.match(h.r.cli(h.r.repo, "roster"), /doing: the client/);
  // told on every call while the link is down: a member working unseen reads away or lost
  const again = spawnSync(process.execPath, [CLI, "doing", "still the client"], { cwd: h.r.wtA, encoding: "utf8", env: h.env, timeout: 30000 });
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, /start your link now/);
  // v1-F6: one link line per answer, never two
  const linkLines = (out: string): number => out.split(/\r?\n/).filter((l) => l.startsWith("start your link now")).length;
  assert.equal(linkLines(r.stdout), 1, r.stdout);
  assert.equal(linkLines(again.stdout), 1, again.stdout);
  const posted = spawnSync(process.execPath, [CLI, "post", "hello"], { cwd: h.r.wtA, encoding: "utf8", env: h.env, timeout: 30000 });
  assert.equal(posted.status, 0, posted.stderr);
  assert.equal(linkLines(posted.stdout), 1, posted.stdout);
});

test("in a harness session, the orchestrator's own link down is the first line of its answer, never the last", () => {
  const h = joinedInHarness();
  const r = spawnSync(process.execPath, [CLI, "post", "hello", "--as", "harness-plan/orchestrator"], { cwd: h.r.repo, encoding: "utf8", env: h.env, timeout: 30000 });
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.trimEnd().split(/\r?\n/);
  assert.match(lines[0], new RegExp(`^YOUR link, the orchestrator's, is down: .* link --run ${h.run} --as harness-plan/orchestrator\\. .* resume --as harness-plan/orchestrator says where each seat stands$`));
  assert.equal(lines.filter((l) => / link --run /.test(l)).length, 1, r.stdout);
});

test("in a harness session, on a closed run, no verb prints the link line: end prints the summary prompt the closed line promised (S62, validation 2)", () => {
  const h = joinedInHarness();
  h.r.cli(h.r.repo, "close", "--run", String(h.run), "--confirm", "--as", "harness-plan/orchestrator");
  for (const argv of [["post", "still here?"], ["end"], ["end"]]) {
    // a closed run's member is named: its worktree no longer identifies it
    const r = spawnSync(process.execPath, [CLI, ...argv, "--as", h.member.name], { cwd: h.r.wtA, encoding: "utf8", env: h.env, timeout: 30000 });
    assert.equal(r.status, 0, r.stderr);
    assert.doesNotMatch(r.stdout + r.stderr, /start your link now/, argv.join(" "));
    if (argv[0] === "end") assert.equal(r.stdout, `run ${h.run} closed: harness-plan/S3 ended; return your summary now (your link and listener background tasks end on their own, and their end notices are not news)\n`);
  }
});

test("outside a harness session, a verb finding no link spawns one detached, as before (D32)", async () => {
  const h = joinedInHarness();
  const spawned = countLinkSpawns();
  const b = await connectBoard({ dataRoot: h.r.home, member: h.member, harness: false });
  try {
    assert.equal(b.linkMissing, false);
    assert.equal((await b.participant(h.member.name))?.name, h.member.name);
  } finally {
    b.close();
  }
  assert.equal(spawned.length, 1, "one detached link");
});

test("a member owing the phase whose only link is killed reads lost within 66 s of the link's loss, its board calls notwithstanding (D12, D36, D39, board-split D55, fix2)", { timeout: 100000 }, async () => {
  const h = joinedInHarness();
  const link = startAgentLink(h);
  const exited = new Promise((resolve) => link.on("exit", resolve));
  const verb = spawnSync(process.execPath, [CLI, "doing", "the client"], { cwd: h.r.wtA, encoding: "utf8", env: h.env, timeout: 30000 });
  assert.equal(verb.status, 0, verb.stderr);
  assert.doesNotMatch(verb.stdout, /start your link now/, "the verb went through the agent's link");
  // it owes work (the open phase undone): a link down on it is lost, never away
  h.r.cli(h.r.repo, "phase", "--confirm", "build", "build the client", "--as", "harness-plan/orchestrator");
  const took = spawnSync(process.execPath, [CLI, "wait", "--mentions", "--timeout", "200"], { cwd: h.r.wtA, encoding: "utf8", env: h.env, timeout: 30000 });
  assert.equal(took.status, 0, took.stderr);
  link.kill();
  await exited;
  // the page's reading, straight to the server: no link of S3 is started by it. The gone event is waited for as itself
  // and timed on the server's own clock, from when it saw the link lost to the event's time: never by how fast this
  // loaded machine runs the test's reads (S31, T14)
  const reader = await connectBoard({ dataRoot: h.r.home });
  // the member's own calls, straight to the server: declared, without presence (trust-adaptations#D5)
  const memberDirect = await connectDirectBoard(h.r.home, h.member);
  let gone: { at: string } | undefined;
  let state = "";
  let aliveAt: number | null = null;
  try {
    const me = (await reader.participant(h.member.name))!;
    const repo = me.repo;
    // fix2: the member still calls the board (a doing every 5 s, through no link of its own): the link's own fact decides
    let calledAt = 0;
    for (const end = Date.now() + 80_000; !gone && Date.now() < end; await new Promise((res) => setTimeout(res, 250))) {
      if (Date.now() - calledAt >= 5_000) {
        await memberDirect.setDoing(me, "still calling, its link dead");
        calledAt = Date.now();
      }
      gone = (await reader.snapshot(repo)).events.find((e) => e.event === "lost" && e.body.startsWith("lost harness-plan/S3"));
    }
    const entry = (await reader.roster(repo)).find((e) => e.name === h.member.name);
    state = entry?.badge?.name ?? "";
    // the server's own last sign of the link: when it saw it lost (or, past a restart, its start, D37)
    aliveAt = entry?.aliveAt ?? null;
  } finally {
    reader.close();
    memberDirect.close();
  }
  assert.ok(gone, "the server's tick posted lost harness-plan/S3");
  assert.equal(state, "lost");
  const db = openRawStore(path.join(h.r.home, "swarm.sqlite"), { readOnly: true });
  const lost = db.prepare("SELECT lost_at FROM member_links WHERE run = ? AND member = 'S3'").get(h.run) as { lost_at: number | null } | undefined;
  db.close();
  assert.ok(lost?.lost_at != null && aliveAt !== null, "the server recorded S3's link lost");
  const afterLoss = Date.parse(gone.at) - aliveAt;
  assert.ok(afterLoss >= 60_000 && afterLoss <= 66_000, `gone posted ${afterLoss} ms after the server's last sign of the link (stored lost_at ${lost.lost_at}, ${Date.parse(gone.at) - lost.lost_at} ms)`);
  assert.equal(await answers(linkPipe(h.r.home, h.run, h.member.name)), false, "no link of S3 came back");
  const told = h.r.cli(h.r.repo, "wait", "--mentions", "--timeout", "200", "--as", "harness-plan/orchestrator");
  assert.match(told, /lost harness-plan\/S3/);
});
