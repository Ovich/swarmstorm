// What a run met on 2026-12-24, end to end, on the CLI, a server and each member's own link: a member copied another's 81
// changed files into its worktree, looked, and dropped them; the board had told it 81 overlaps within one second. And a
// real overlap on many files: one post, settled by running the line it prints.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { makeRepo, type Repo } from "./fixtures/worktrees.ts";
import { openRawStore } from "./fixtures/raw-store.ts";

const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const FILES = Array.from({ length: 81 }, (_, i) => `src/part-${i}.ts`);

function read<T>(r: Repo, sql: string): T[] {
  const db = openRawStore(r.store, { readOnly: true });
  try {
    return db.prepare(sql).all() as T[];
  } finally {
    db.close();
  }
}
const heldBy = (r: Repo, seat: string): number =>
  read<{ n: number }>(r, `SELECT COUNT(*) AS n FROM claims c JOIN participants p ON p.id = c.participant WHERE p.seat = '${seat}'`)[0].n;
const flags = (r: Repo) => read<{ seq: number; meta: string }>(r, "SELECT seq, meta FROM messages WHERE event = 'flag' ORDER BY seq");
async function until(what: string, holds: () => boolean, ms = 40_000): Promise<void> {
  for (const end = Date.now() + ms; Date.now() < end; await pause(200)) if (holds()) return;
  assert.fail(`not within ${ms / 1000} s: ${what}`);
}

test("81 files of another's work copied in and dropped: no overlap; then really changed by both: one, and one agreement settles it", { timeout: 150_000 }, async () => {
  const before = process.env.SWARM_OVERLAP_SETTLE_MS;
  delete process.env.SWARM_OVERLAP_SETTLE_MS;
  const r = makeRepo("swarm-overlap-live-");
  try {
    const seats = path.join(r.home, "seats.json");
    fs.writeFileSync(seats, JSON.stringify(["w1", "w3"].map((id) => ({ id, blockers: [] }))));
    const run = r.cli(r.repo, "open", "--kind", "task", "--group", "g", "--title", "t", "--seats", seats).split("\n")[0].trim();
    for (const [seat, dir] of [["w1", r.wtA], ["w3", r.wtB]]) {
      r.cli(dir, "join", "--run", run, "--seat", seat, "--doing", "x", "--as", `g/${seat}`);
      r.cli(dir, "doing", "x", "--as", `g/${seat}`);
    }
    for (const f of FILES) fs.writeFileSync(path.join(r.wtA, f), `w1's ${f}\n`);
    await until("w1 holds its files", () => heldBy(r, "w1") === FILES.length);
    // the copy, its content no longer w1's where w1 went on; the board sees it, and it is gone seconds later
    for (const f of FILES) fs.writeFileSync(path.join(r.wtB, f), `w1's ${f}, a moment ago\n`);
    await until("the board saw the copy", () => heldBy(r, "w3") === FILES.length);
    for (const f of FILES) fs.rmSync(path.join(r.wtB, f));
    await until("the copy is dropped", () => heldBy(r, "w3") === 0);
    await pause(16_000);
    assert.equal(flags(r).length, 0, "nobody was told of the copy");

    const shared = FILES.slice(0, 30);
    for (const f of shared) fs.writeFileSync(path.join(r.wtB, f), `w3's ${f}\n`);
    await until("the overlap is told", () => flags(r).length > 0);
    const [flag, ...more] = flags(r);
    assert.equal(more.length, 0, "one post for the thirty files");
    assert.deepEqual((JSON.parse(flag.meta) as { paths: string[] }).paths.sort(), [...shared].sort());
    const told = r.cli(r.wtB, "wait", "--mentions", "--timeout", "3000", "--as", "g/w3");
    assert.match(told, /changes 30 files g\/w1 changes too: .* and 10 more\. Settle them here, in one agreement/);
    assert.match(told, new RegExp(`settle it: .*agree .*--with g/w1 --about "#${flag.seq}"`));
    r.cli(r.wtB, "agree", "@w1 w1 keeps the first half", "--with", "g/w1", "--about", `#${flag.seq}`, "--as", "g/w3");
    assert.match(r.cli(r.wtA, "wait", "--mentions", "--timeout", "3000", "--as", "g/w1"), /w1 keeps the first half/);
    // dropped and made again, long enough to be told: they agreed, nobody is
    for (const f of shared) fs.rmSync(path.join(r.wtB, f));
    await until("dropped", () => heldBy(r, "w3") === 0);
    for (const f of shared) fs.writeFileSync(path.join(r.wtB, f), `w3's ${f} again\n`);
    await pause(18_000);
    assert.equal(flags(r).length, 1);
  } finally {
    if (before !== undefined) process.env.SWARM_OVERLAP_SETTLE_MS = before;
    r.cleanup();
  }
});
