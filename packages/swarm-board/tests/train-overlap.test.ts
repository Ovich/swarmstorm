// A run that merges through a train, end to end: real worktrees, a real server and each member's own link. What others
// merged into the train is no change of the member that rebased on it, so only a file two members change is flagged.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openRawStore } from "./fixtures/raw-store.ts";
import { stopServerOf } from "./fixtures/server.ts";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "cli", "index.ts");
let home: string;
let repo: string;
let run: string;

const swarm = (...argv: string[]): string => {
  const env = { ...process.env, SWARM_ROOT: home, SWARMSTORM_HOME: home, SWARM_NO_POLLER: "1" };
  const r = spawnSync(process.execPath, [CLI, ...argv], { cwd: repo, encoding: "utf8", env });
  assert.equal(r.status, 0, `${argv.join(" ")}: ${r.stderr}`);
  return r.stdout;
};
const git = (cwd: string, ...argv: string[]): void => {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...argv], { cwd, encoding: "utf8" });
  assert.equal(r.status, 0, `git ${argv.join(" ")}: ${r.stderr}`);
};
const commit = (dir: string, files: string[]): void => {
  for (const f of files) fs.writeFileSync(path.join(dir, f), `${dir}\n`);
  git(dir, "add", ".");
  git(dir, "commit", "-qm", files[0]);
};
const worktree = (seat: string): string => path.join(repo, ".git", "swarm", "worktrees", run, seat);

/** What the board holds now: each seat's files, and every overlap posted, as `<writer>: <path>`. */
function onBoard(): { held: Record<string, string[]>; flags: string[] } {
  const db = openRawStore(path.join(home, "swarm.sqlite"), { readOnly: true });
  try {
    const held: Record<string, string[]> = {};
    const claims = db.prepare("SELECT p.seat, c.path FROM claims c JOIN participants p ON p.id = c.participant ORDER BY p.seat, c.path").all();
    for (const c of claims) (held[String(c.seat)] ??= []).push(String(c.path));
    const flags = db.prepare("SELECT p.seat, m.about FROM messages m JOIN participants p ON p.id = m.author WHERE m.event = 'flag' ORDER BY m.seq").all();
    return { held, flags: flags.map((f) => `${String(f.seat)}: ${String(f.about)}`) };
  } finally {
    db.close();
  }
}
/** Waits until the links have sent exactly `held`; past the time, fails on what the board holds instead. */
async function untilHeld(held: Record<string, string[]>): Promise<void> {
  for (const until = Date.now() + 30_000; Date.now() < until; await new Promise((r) => setTimeout(r, 300)))
    if (JSON.stringify(onBoard().held) === JSON.stringify(held)) return;
  assert.deepEqual(onBoard().held, held);
}

beforeEach(() => {
  home = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-train-"));
  repo = path.join(home, "repo");
  fs.mkdirSync(repo);
  git(repo, "init", "-qb", "main");
  commit(repo, ["root.txt"]);
  git(repo, "branch", "train");
  const seats = path.join(home, "seats.json");
  fs.writeFileSync(seats, JSON.stringify(["w1", "w2", "w3"].map((id) => ({ id, blockers: [] }))));
  run = swarm("open", "--kind", "task", "--group", "g", "--title", "t", "--seats", seats).split("\n")[0].trim();
  for (const seat of ["w1", "w2", "w3"]) {
    swarm("join", "--run", run, "--seat", seat, "--doing", "x", "--as", `g/${seat}`);
    // outside a harness the member's link is started by its first verb after the join
    swarm("doing", "x", "--as", `g/${seat}`);
  }
});
afterEach(() => {
  swarm("close", "--run", run, "--confirm", "--as", "g/orchestrator");
  stopServerOf(home);
  fs.rmSync(home, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
});

test("members rebased on the train hold their own files alone, and only the one two of them change is flagged", async () => {
  commit(worktree("w1"), ["merged-1.txt", "merged-2.txt", "merged-3.txt"]);
  swarm("merge-lock", "--onto", "train", "--as", "g/w1");
  git(worktree("w2"), "rebase", "-q", "train");
  commit(worktree("w2"), ["both.txt", "w2.txt"]);
  await untilHeld({ w2: ["both.txt", "w2.txt"] });
  git(worktree("w3"), "rebase", "-q", "train");
  commit(worktree("w3"), ["both.txt", "w3.txt"]);
  await untilHeld({ w2: ["both.txt", "w2.txt"], w3: ["both.txt", "w3.txt"] });
  assert.deepEqual(onBoard().flags, ["w3: both.txt"]);
});
