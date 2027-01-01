// What the CLI's test files share: a temporary data home and repository per test, the CLI run in it, stand-ins and seats.
import { beforeEach, afterEach } from "node:test";
import { openRawStore } from "./raw-store.ts";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stopServerOf } from "./server.ts";

/** A message's body as stored, null when no message has that seq (the read verb is gone). */
export const storedBody = (seq: string | number): string | null => {
  const db = openRawStore(path.join(toolRoot, "swarm.sqlite"), { readOnly: true });
  try {
    const r = db.prepare("SELECT body FROM messages WHERE seq = ?").get(Number(seq)) as { body: string } | undefined;
    return r ? r.body : null;
  } finally {
    db.close();
  }
};

export const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "src", "cli", "index.ts");

export let toolRoot: string;

export let repo: string;

// SWARM_ROOT = where the code would be; SWARMSTORM_HOME = where the data goes.
// The suite points both at one temp dir so a run leaves nothing in the real home.
export const env = () => ({ ...process.env, SWARM_ROOT: toolRoot, SWARMSTORM_HOME: toolRoot, SWARM_NO_POLLER: "1" });

export const runIn = (cwd: string, ...argv: string[]) => spawnSync(process.execPath, [CLI, ...argv], { cwd, encoding: "utf8", env: env() });

export const run = (...argv: string[]) => runIn(repo, ...argv);

export const git = (cwd: string, ...argv: string[]): void => {
  const r = spawnSync("git", argv, { cwd, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
};

export const SLICES = JSON.stringify([
  { id: "S3", blockers: [] },
  { id: "S5", blockers: ["S3"] },
]);

export const openRun = (plan = "review-tool", cwd = repo): number => {
  const slices = path.join(toolRoot, `${plan}.slices.json`);
  fs.writeFileSync(slices, SLICES);
  const r = runIn(cwd, "open", "--plan", plan, "--title", "A plan", "--seats", slices);
  assert.equal(r.status, 0, r.stderr);
  return Number(r.stdout.split("\n")[0].trim()); // the run id, then the board's URL when aiview registered it
};

beforeEach(() => {
  toolRoot = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-cli-"));
  repo = path.join(toolRoot, "repo");
  fs.mkdirSync(repo);
  git(repo, "init", "-q");
  // the files the tests claim and post about: a claim of a path that exists nowhere is refused (D6)
  for (const f of ["a", "b", "held", "holds", "mine", "nobody", "page", "x", "board/board"]) {
    fs.mkdirSync(path.dirname(path.join(repo, "src", `${f}.ts`)), { recursive: true });
    fs.writeFileSync(path.join(repo, "src", `${f}.ts`), "export {};\n");
  }
  git(repo, "add", ".");
  git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "root");
});

afterEach(() => {
  stopServerOf(toolRoot);
  // Windows may briefly hold handles of a just-ended child; a leaked temp dir
  // must not fail the suite.
  for (let i = 0; ; i++) {
    try {
      fs.rmSync(toolRoot, { recursive: true, force: true });
      return;
    } catch {
      if (i >= 5) {
        console.warn(`cleanup: temp dir left behind: ${toolRoot}`);
        return;
      }
      spawnSync(process.execPath, ["-e", "setTimeout(()=>{},200)"]);
    }
  }
});

/** A stand-in for aiview's CLI: `status` answers project `p`, `board --repo` adds the repository to
 *  the project's board in `<toolRoot>/boards.json` and answers the /board link; every call's argv is logged. */
export const fakeAiview = (): { launcher: string; log: string; boards: string } => {
  const launcher = path.join(toolRoot, "fake-aiview.mjs");
  const log = path.join(toolRoot, "aiview.log");
  const boards = path.join(toolRoot, "boards.json");
  fs.writeFileSync(boards, "{}");
  fs.writeFileSync(
    launcher,
    `import fs from "node:fs";
const argv = process.argv.slice(2).filter((a) => a !== "--json");
const [verb] = argv;
fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify(process.argv.slice(2)) + "\\n");
const file = ${JSON.stringify(boards)};
const all = JSON.parse(fs.readFileSync(file, "utf8"));
const flag = (n) => argv[argv.indexOf(n) + 1];
if (verb === "status") console.log(JSON.stringify({ cwdProject: "p" }));
else if (verb === "board") {
  const project = flag("--project");
  const repos = all[project] ?? [];
  if (!repos.includes(flag("--repo"))) repos.push(flag("--repo"));
  all[project] = repos;
  fs.writeFileSync(file, JSON.stringify(all));
  console.log(JSON.stringify({ project, repos, url: "http://localhost:4321/#board&repo=p" }));
}
else process.exit(1);
`,
  );
  return { launcher, log, boards };
};

export const aiviewCalls = (log: string): string[][] => fs.readFileSync(log, "utf8").trim().split("\n").map((l) => JSON.parse(l) as string[]);

export const boardRepos = (boards: string): string[] => (JSON.parse(fs.readFileSync(boards, "utf8")) as Record<string, string[]>).p ?? [];

/** Each open names a group of its own: a group names one open run per project (board-split#D58). */
export let openedGroups = 0;

export const openWith = (aiview: string, cwd = repo) => {
  const slices = path.join(toolRoot, "s.json");
  fs.writeFileSync(slices, SLICES);
  return spawnSync(process.execPath, [CLI, "open", "--plan", `review-tool-${++openedGroups}`, "--title", "A plan", "--seats", slices, "--json"], {
    cwd,
    encoding: "utf8",
    env: { ...env(), SWARM_AIVIEW: aiview },
  });
};

export const LISTEN = (member: string): string =>
  `start your listener now, in the background (your harness's background task): node ${CLI.replace(/\\/g, "/")} wait --mentions --as ${member}`;

export const START_LINK = (member: string, run: string): string =>
  `start your link now, in the background (your harness's background task): node ${CLI.replace(/\\/g, "/")} link --run ${run} --as ${member}`;

/** Takes the merge lock onto trunk, as a code run asks before merged. */
export const lock = (as: string[]) => {
  // a branch no checkout holds, at the run's base: merge-lock refuses one checked out
  spawnSync("git", ["branch", "-f", "trunk", "HEAD"], { cwd: repo });
  const r = run("merge-lock", "--lock-only", "--onto", "trunk", ...as);
  assert.equal(r.status, 0, r.stderr + r.stdout);
};

// ---- kinds: open, join, post, endorse, delivery, code verbs, help (SL2) ----

export const SEATS = JSON.stringify([
  { id: "architect", role: "designs", blockers: [] },
  { id: "skeptic", role: "doubts", blockers: [] },
]);

export const openBrainstorm = (group = "idea"): number => {
  const seats = path.join(toolRoot, `${group}.seats.json`);
  fs.writeFileSync(seats, SEATS);
  const r = run("open", "--kind", "brainstorm", "--group", group, "--title", "An idea", "--seats", seats);
  assert.equal(r.status, 0, r.stderr);
  return Number(r.stdout.split("\n")[0].trim());
};

export const joinSeat = (id: number, seat: string, ...extra: string[]) => run("join", "--run", String(id), "--seat", seat, "--doing", "thinking", ...extra);

export const seqOf = (out: string): string => out.match(/^#(\d+)/m)![1];

// ── idea 3: phases offered when a swarm opens (note #12311, C3 as #12346) ──────────────

export const seatsFile = (name: string, ids: string[]) => {
  const f = path.join(toolRoot, `${name}.seats.json`);
  fs.writeFileSync(f, JSON.stringify(ids.map((id) => ({ id, blockers: [] }))));
  return f;
};

export const PHASE_CMD = (group: string) => new RegExp(`: node \\S+ phase <name> "<its message>" --as ${group}\\/orchestrator$`);
