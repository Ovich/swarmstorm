// The overlap simulation: three members with real git worktrees do, at random, what members of a run do (edit, commit,
// copy another's work and drop it, take over a branch, rebase, merge, stash, agree), on a real board whose clock is the
// simulation's. A model kept apart from the product, plain maps of path to content, says at every moment who changes
// what; the flags the board posts are held against it. One seed is one scenario, the same each time.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { mock } from "node:test";
import { openBoard, type Board, type Participant } from "../../src/board/board.ts";
import { changedSet } from "../../src/host/git.ts";
import { codeVerbs } from "../../src/packs/code/calls.ts";
import { openRawStore } from "./raw-store.ts";

/** How long an overlap lasts before it is worth telling, and how late the board may then be: a look and a heartbeat. */
const SETTLE_MS = 10_000;
const LATE_MS = 8_000;
const FILES = Array.from({ length: 8 }, (_, i) => `src/f${i}.txt`);
const SEATS = ["w1", "w2", "w3"];

type Content = Map<string, string>;
/** A commit: itself (two branches share it when it is the same object) and the content it holds. */
type Commit = { files: Content };
/** `history`: its branch, oldest first. `files`: its worktree as it stands. */
type Member = { seat: string; dir: string; history: Commit[]; /** every commit its branch ever had, those since rewritten too */ past: Set<Commit>; files: Content; who: Participant; sent: string | null; since: Map<string, number> };
export type Flagged = { at: number; writer: string; holder: string; paths: string[] };
export type Outcome = { faults: string[]; flags: Flagged[]; story: string[] };

/** A small seeded generator (mulberry32): the scenario is its seed's. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function git(cwd: string, ...argv: string[]): string {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "core.autocrlf=false", "-c", "commit.gpgsign=false", ...argv], { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${argv.join(" ")} in ${cwd}: ${r.stdout}${r.stderr}`);
  return r.stdout.trim();
}

/** The last of `commits` that `test` holds for; the start commit is in every branch, so there is one. */
const lastOf = (commits: Commit[], test: (c: Commit) => boolean): Commit => commits.filter(test).at(-1)!;
const differing = (a: Content, b: Content): string[] => [...new Set([...a.keys(), ...b.keys()])].filter((f) => a.get(f) !== b.get(f)).sort();

/** Runs scenario `seed`: `steps` random acts, or the acts named in `script`, each `<seat> <act> [<other seat>, or the files of an edit: f0,f1] [+<seconds until the next, 20>]`. */
export async function simulate(seed: number, steps: number, script?: string[]): Promise<Outcome> {
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), "swarm-overlap-sim-")));
  const repo = path.join(root, "repo");
  const store = path.join(root, "swarm.sqlite");
  const rnd = random(seed);
  const pick = <T>(xs: T[]): T => xs[Math.floor(rnd() * xs.length)];
  const faults: string[] = [];
  const flags: Flagged[] = [];
  const story: string[] = [];
  let now = Date.parse("2026-01-01T00:00:00Z");
  let written = 0;
  let lastSeq = 0;
  mock.timers.enable({ apis: ["Date"], now });
  let board: Board | null = null;
  try {
    fs.mkdirSync(path.join(repo, "src"), { recursive: true });
    git(repo, "init", "-qb", "main");
    const start: Commit = { files: new Map(FILES.slice(0, 6).map((f) => [f, `${f} at the start\n`])) };
    let train: Commit[] = [start];
    /** The paths `m` changes, as the model has it: what differs from the last commit of its branch the train has too,
     *  so a commit shared with a member that merged it is no longer a change. */
    const changedBy = (m: Member): string[] => differing(m.files, lastOf(m.history, (c) => train.includes(c)).files);
    for (const [f, text] of start.files) fs.writeFileSync(path.join(repo, f), text);
    git(repo, "add", ".");
    git(repo, "commit", "-qm", "start");
    git(repo, "branch", "train");
    board = await openBoard(store);
    const on = board;
    const gitDir = path.join(repo, ".git");
    const run = on.openRun({ repo: gitDir, kind: "task", group: "g", title: "T", seats: SEATS.map((id) => ({ id, blockers: [] })) });
    const code = codeVerbs(on);
    const members: Member[] = SEATS.map((seat) => {
      const dir = path.join(root, seat);
      git(repo, "worktree", "add", "-q", "-b", seat, dir, "train");
      const who = on.join({ run: run.id, seat, doing: "x", files: [], place: dir }).member;
      return { seat, dir, history: [start], past: new Set([start]), files: new Map(start.files), who, sent: null, since: new Map() };
    });
    const db = openRawStore(store, { readOnly: true });
    /** The member's branch is now `history`. */
    const moveTo = (m: Member, history: Commit[]): void => {
      m.history = history;
      for (const c of history) m.past.add(c);
    };
    /** Whether `m` has `f` as in the last commit it has from `o`: code it took, not a change it made. */
    const took = (m: Member, o: Member, f: string): boolean => m.files.get(f) === lastOf(m.history, (c) => o.past.has(c)).files.get(f);
    /** Whether `a` and `b` each changed `f` themselves, to different ends: the overlap worth telling. */
    const clash = (a: Member, b: Member, f: string): boolean => {
      if (a.files.get(f) === b.files.get(f) || took(a, b, f) || took(b, a, f)) return false;
      const [fromB, fromA] = [lastOf(a.history, (c) => b.past.has(c)), lastOf(b.history, (c) => a.past.has(c))];
      if (b.files.get(f) === fromB.files.get(f) || a.files.get(f) === fromA.files.get(f)) return false;
      return !members.some((c) => c !== a && c !== b && c.since.has(f) && (took(a, c, f) || took(b, c, f)));
    };
    let delivering: Member | null = null;
    const agreed = new Set<string>();
    /** by path, when somebody began to change it with nobody else on it: an overlap flagged before that is another one */
    const episode = new Map<string, number>();
    const pairKey = (a: string, b: string, f: string): string => `${[a, b].sort().join("+")} ${f}`;
    const dirty = (m: Member): boolean => git(m.dir, "status", "--porcelain") !== "";

    /** The link's look: two readings that agree, sent when they differ from the last sent. */
    const look = (m: Member): void => {
      const read = (): string[] | null => changedSet(m.dir, ["main", "train"]);
      const files = read();
      const key = JSON.stringify(files);
      if (!files || key === m.sent || JSON.stringify(read()) !== key) return;
      m.sent = key;
      const held = new Set(files);
      for (const f of [...m.since.keys()]) if (!held.has(f)) m.since.delete(f);
      for (const f of files) {
        if (m.since.has(f)) continue;
        if (!members.some((o) => o !== m && o.since.has(f))) episode.set(f, now);
        m.since.set(f, now);
      }
      code.changes(m.who, files);
    };
    /** The flags posted since the last reading, each held against the model as it stands. */
    const readFlags = (): void => {
      const rows = db.prepare("SELECT seq, about, meta FROM messages WHERE event = 'flag' AND seq > ? ORDER BY seq").all(lastSeq) as { seq: number; about: string | null; meta: string }[];
      const told = new Set<string>();
      for (const r of rows) {
        lastSeq = Number(r.seq);
        const meta = JSON.parse(r.meta) as { holder: string; holders?: string[]; writer: string; paths?: string[] };
        for (const holder of meta.holders ?? [meta.holder]) {
        const flag: Flagged = { at: now, writer: meta.writer.slice(2), holder: holder.slice(2), paths: meta.paths ?? [String(r.about)] };
        const [w, h] = [flag.writer, flag.holder].map((s) => members.find((m) => m.seat === s)!);
        const says = `flag to ${w.seat} on ${h.seat}`;
        if (told.has(says)) faults.push(`${says}: told twice in one look, one post would do`);
        told.add(says);
        if (delivering === w) faults.push(`${says}: told while it delivers`);
        for (const f of flag.paths) {
          const fault = (why: string): void => void faults.push(`${says}, ${f}: ${why}`);
          if (!changedBy(w).includes(f) || !changedBy(h).includes(f)) fault("the two do not both change it");
          else if (w.files.get(f) === h.files.get(f)) fault("both have the same content");
          else if (!clash(w, h, f)) fault("one of them only took it from another member");
          else if ([w, h].some((m) => now - (m.since.get(f) ?? now) < SETTLE_MS)) fault("one of them has only just begun to change it");
          if (agreed.has(pairKey(w.seat, h.seat, f))) fault("they had agreed on it");
          if (flags.some((o) => pairKey(o.writer, o.holder, f) === pairKey(flag.writer, flag.holder, f) && o.paths.includes(f) && o.at >= episode.get(f)!)) fault("told before");
        }
        flags.push(flag);
        }
      }
    };
    /** Every lasting overlap was told or agreed. */
    const checkNoneMissed = (): void => {
      for (const [i, a] of members.entries())
        for (const b of members.slice(i + 1))
          for (const f of changedBy(a)) {
            const [sa, sb] = [a.since.get(f), b.since.get(f)];
            if (sa === undefined || sb === undefined || !changedBy(b).includes(f) || !clash(a, b, f)) continue;
            // since when all of it holds: both change it, each its own way, and neither delivers
            const since = Math.max(sa, sb, differSince.get(pairKey(a.seat, b.seat, f)) ?? now);
            if (now - since < SETTLE_MS + LATE_MS || agreed.has(pairKey(a.seat, b.seat, f))) continue;
            const told = flags.some((o) => pairKey(o.writer, o.holder, f) === pairKey(a.seat, b.seat, f) && o.paths.includes(f) && o.at >= episode.get(f)!);
            if (!told) faults.push(`${a.seat} and ${b.seat} both change ${f} for ${(now - since) / 1000} s, and nobody was told`);
          }
    };
    const differSince = new Map<string, number>();
    const noteDiffering = (): void => {
      for (const [i, a] of members.entries())
        for (const b of members.slice(i + 1))
          for (const f of FILES) {
            const key = pairKey(a.seat, b.seat, f);
            if (!clash(a, b, f) || a === delivering || b === delivering) differSince.delete(key);
            else if (!differSince.has(key)) differSince.set(key, now);
          }
    };
    /** `s` seconds pass: each second the clock moves, every 5th each link gives a sign of life. */
    const pass = (s: number): void => {
      noteDiffering();
      for (let i = 0; i < s; i++) {
        now += 1000;
        mock.timers.setTime(now);
        if ((now / 1000) % 5 === 0) {
          for (const m of members) on.packCall(m.who, "overlaps", {});
          readFlags();
        }
      }
      checkNoneMissed();
    };

    const write = (m: Member, files: string[]): void => {
      for (const f of files) {
        const text = `${m.seat} wrote this, ${++written}\n`;
        fs.writeFileSync(path.join(m.dir, f), text);
        m.files.set(f, text);
      }
    };
    const commit = (m: Member): void => {
      if (!dirty(m)) return;
      git(m.dir, "add", "-A");
      git(m.dir, "commit", "-qm", "work");
      moveTo(m, [...m.history, { files: new Map(m.files) }]);
    };
    /** Rebased onto the train, or onto another member's branch to work on top of it. */
    const rebase = (m: Member, onto?: Member): void => {
      const target = onto ? onto.history : train;
      commit(m);
      git(m.dir, "rebase", "-q", "--reapply-cherry-picks", "-X", "theirs", onto?.seat ?? "train");
      const tip = target.at(-1)!;
      if (m.history.includes(tip)) return;
      // each of its own commits made again on that tip, its content winning; one that changes nothing there is gone
      const replayed = [...target];
      m.history.forEach((c, i) => {
        if (target.includes(c)) return;
        const files = new Map(replayed.at(-1)!.files);
        for (const f of differing(c.files, m.history[i - 1].files)) files.set(f, c.files.get(f)!);
        if (differing(files, replayed.at(-1)!.files).length) replayed.push({ files });
      });
      moveTo(m, replayed);
      m.files = new Map(replayed.at(-1)!.files);
    };
    const others = (m: Member): Member[] => members.filter((o) => o !== m);

    const ACTS: Record<string, (m: Member, other: Member, files?: string[]) => void> = {
      edit: (m, _o, files) => write(m, files ?? [pick(FILES), pick(FILES)]),
      commit,
      // what set 81 flags off in one second: another's unfinished work copied in, looked at, and dropped seconds later
      "copy-and-drop": (m, o) => {
        commit(m);
        const before = new Map(m.files);
        for (const f of changedBy(o)) {
          fs.writeFileSync(path.join(m.dir, f), o.files.get(f)!);
          m.files.set(f, o.files.get(f)!);
        }
        noteDiffering();
        look(m);
        readFlags();
        pass(4);
        git(m.dir, "reset", "-q", "--hard");
        git(m.dir, "clean", "-qfd");
        m.files = before;
      },
      // a seat taking another's work over: the same commits on its own branch, both worktrees left as they are
      "take-over": (m, o) => {
        commit(o);
        commit(m);
        git(m.dir, "reset", "-q", "--hard", o.seat);
        moveTo(m, o.history);
        m.files = new Map(o.files);
      },
      rebase: (m) => rebase(m),
      // what set 164 flags off at 00:39 and 00:40: a member working on top of another's branch, the other going on
      "rebase-onto": (m, o) => rebase(m, o),
      amend: (m) => {
        if (!dirty(m) || train.includes(m.history.at(-1)!)) return;
        git(m.dir, "add", "-A");
        // an amend back to its parent's content is refused by git
        if (!differing(m.files, m.history.at(-2)!.files).length) return;
        git(m.dir, "commit", "-q", "--amend", "-m", "work, again");
        moveTo(m, [...m.history.slice(0, -1), { files: new Map(m.files) }]);
      },
      // a delivery: the lock, the rebase, its checks running, the merge
      merge: (m) => {
        code.lockMerge(m.who, "train");
        delivering = m;
        rebase(m);
        look(m);
        readFlags();
        pass(12);
        delivering = null;
        const files = changedBy(m);
        git(repo, "branch", "-f", "train", m.seat);
        train = m.history;
        code.merged(m.who, git(m.dir, "rev-parse", "HEAD"), files);
        for (const f of files) m.since.delete(f);
        m.sent = null;
      },
      stash: (m) => {
        if (!dirty(m)) return;
        git(m.dir, "stash", "-qu");
        look(m);
        pass(2);
        git(m.dir, "stash", "pop", "-q");
      },
      agree: (m) => {
        const flag = flags.filter((f) => f.writer === m.seat).at(-1);
        if (!flag) return;
        for (const f of flag.paths) {
          on.post(m.who, `@${flag.holder} each its own lines`, { kind: "agreement", about: f });
          agreed.add(pairKey(flag.writer, flag.holder, f));
        }
      },
      // settled before it happens: two members share a file out, then both change it
      "agree-first": (m, o) => {
        const f = pick(FILES);
        on.post(m.who, `@g/${o.seat} each its own lines of ${f}`, { kind: "agreement", about: f });
        agreed.add(pairKey(m.seat, o.seat, f));
        write(m, [f]);
        look(m);
        write(o, [f]);
        look(o);
      },
      wait: () => {},
    };
    const WEIGHTED = ["edit", "edit", "edit", "commit", "copy-and-drop", "copy-and-drop", "take-over", "rebase", "rebase-onto", "rebase-onto", "amend", "merge", "stash", "agree", "agree-first", "wait", "wait"];

    const acts = script ?? Array.from({ length: steps }, () => "");
    for (const line of acts) {
      const [seat, act, ...rest] = line ? line.split(" ") : [pick(SEATS), pick(WEIGHTED)];
      const [named, wait] = [rest.find((x) => !x.startsWith("+")), rest.find((x) => x.startsWith("+"))];
      const m = members.find((x) => x.seat === seat)!;
      const other = members.find((x) => x.seat === named) ?? pick(others(m));
      const files = act === "edit" ? named?.split(",").map((f) => `src/${f}.txt`) : undefined;
      story.push(`${(now - Date.parse("2026-01-01T00:00:00Z")) / 1000}s ${seat} ${act}${/copy|take|first|onto/.test(act) ? ` ${other.seat}` : ""}`);
      const faultsBefore = faults.length;
      ACTS[act](m, other, files);
      noteDiffering();
      look(m);
      // each link looks on its own: these acts change what another member's changes are, too
      if (/take-over|merge/.test(act)) others(m).forEach(look);
      readFlags();
      pass(script ? Number(wait ?? 20) : 1 + Math.floor(rnd() * 14));
      for (let i = faultsBefore; i < faults.length; i++) faults[i] = `after "${story.at(-1)}": ${faults[i]}`;
    }
    // at rest: everything lasting is told, and the board holds what the model says
    pass(30);
    for (const m of members) {
      const held = on.heldBy(m.who).sort();
      if (JSON.stringify(held) !== JSON.stringify(changedBy(m))) faults.push(`${m.seat} holds ${held.join(" ")} on the board and changes ${changedBy(m).join(" ")}`);
    }
    db.close();
    return { faults: [...new Set(faults)], flags, story };
  } finally {
    board?.close();
    mock.timers.reset();
    fs.rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}
