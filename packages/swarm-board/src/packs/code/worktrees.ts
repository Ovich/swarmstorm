// The worktrees the board makes for a code run's members (kind profile `worktree`): one per seat under
// `<repo's git common dir>/swarm/worktrees/<run>/<seat>`, beside the repository's own git data, never in its tree, on branch `swarm/<run>-<group>/<seat>` from the run's base.
// Removed once clean and merged, the branch kept; what is not removed is said, with why.
// A seat that builds nothing (a verifier, the orchestrator re-running a done-when) gets a check: the same folder, detached
// at the commit it checks, holding no work, removed by its end or its run's close whatever it holds.
// One entry (board-split#D13, widened by #D37): `worktrees(repo)` and the sweeps; paths, branch names, git hidden.
import { hiddenSpawnSync } from "../../host/proc.ts";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { baseRef, git } from "../../host/git.ts";
import { stopLinks } from "../../host/links.ts";
import { canonicalPath, worktreeOf } from "../../host/place.ts";

/** The one folder the board makes worktrees in, and the only one it ever removes from: `<repo>/swarm/worktrees`, `repo` the git common dir. */
const worktreesRoot = (repo: string): string => path.join(repo, "swarm", "worktrees");

const fold = canonicalPath;
const safe = (s: string): string => s.replace(/[^A-Za-z0-9._-]/g, "_");

// the run id keeps two runs apart: group a-b seat c and group a seat b-c never share a folder or a branch
const worktreeDir = (repo: string, run: number, seat: string): string => path.join(worktreesRoot(repo), String(run), safe(seat));
const branchFor = (run: number, group: string, seat: string): string => `swarm/${run}-${group}/${seat}`;

/** A worktree the board made for `repo`: `<repo>/swarm/worktrees/<run>/<seat>`. */
const owned = (wt: string | null, repo: string): wt is string => !!wt && fold(path.dirname(path.dirname(wt))) === fold(worktreesRoot(repo));

/** Every worktree folder under each repository's worktrees folder, run by run. */
const worktreeDirs = (repos: Iterable<string>): string[] => {
  const sub = (d: string) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(d, e.name)) : []);
  return [...new Set(repos)].flatMap((repo) => sub(worktreesRoot(repo)).flatMap(sub));
};

const same = (a: string, b: string): boolean => fold(a) === fold(b);

/** git with its error text: what a refusal quotes. */
function run(cwd: string, ...argv: string[]): { ok: boolean; out: string; err: string } {
  const r = hiddenSpawnSync("git", argv, { cwd, encoding: "utf8" });
  return { ok: r.status === 0, out: (r.stdout ?? "").trim(), err: (r.stderr ?? "").trim() || (r.error?.message ?? "") };
}

/** True when `cwd` is a worktree git added (not the repository's own checkout). */
function inLinkedWorktree(cwd: string): boolean {
  const dir = git(cwd, "rev-parse", "--absolute-git-dir");
  const common = git(cwd, "rev-parse", "--git-common-dir");
  return !!dir && !!common && !same(dir, path.resolve(cwd, common));
}

const branchExists = (cwd: string, branch: string): boolean => git(cwd, "rev-parse", "--verify", "-q", `refs/heads/${branch}`) !== null;
const isAncestor = (cwd: string, ref: string, of: string): boolean => run(cwd, "merge-base", "--is-ancestor", "--end-of-options", ref, of).ok;

/** The seat's worktree, made from `base` or reused when it is there; `cwd` is any checkout of the repository. */
function ensureWorktree(cwd: string, repo: string, runId: number, group: string, seat: string, base: string): { path: string; branch: string; reused: boolean } {
  const at = worktreeDir(repo, runId, seat);
  const branch = branchFor(runId, group, seat);
  const top = fs.existsSync(at) ? git(at, "rev-parse", "--show-toplevel") : null;
  if (top && same(top, at)) return { path: at, branch: git(at, "rev-parse", "--abbrev-ref", "HEAD") ?? branch, reused: true };
  if (fs.existsSync(at) && fs.readdirSync(at).length) throw new Error(`${at} exists and is not a worktree: remove it, then join again`);
  // a registration whose folder went is pruned first, or git refuses the path
  run(cwd, "worktree", "prune");
  fs.mkdirSync(path.dirname(at), { recursive: true });
  // a branch left by an earlier worktree of the seat: reset to the base when merged, kept as it is when not
  const from = baseRef(cwd, base);
  const argv = !branchExists(cwd, branch) ? ["-b", branch, "--end-of-options", at, from] : isAncestor(cwd, branch, from) ? ["-B", branch, "--end-of-options", at, from] : ["--end-of-options", at, branch];
  const r = run(cwd, "worktree", "add", "-q", ...argv);
  if (!r.ok) throw new Error(`git worktree add ${argv.join(" ")} failed: ${r.err}`);
  return { path: at, branch, reused: false };
}

/** V-50 (D63): the run's target as a reader names it: the branch; a commit only when the run was opened on no branch,
 *  said so. */
function targetName(cwd: string, into: string): string {
  if (git(cwd, "rev-parse", "--verify", "-q", "--end-of-options", `refs/heads/${into}`) !== null || git(cwd, "rev-parse", "--verify", "-q", "--end-of-options", `refs/remotes/origin/${into}`) !== null) return into;
  return /^[0-9a-f]{7,40}$/i.test(into) ? `commit ${into.slice(0, 8)} (the run's base; it was opened on no branch)` : into;
}

/** True when a folder is there without the `.git` every worktree has: git let go of it. On Windows `git worktree remove` empties and
 *  unregisters a worktree, then fails on its folder while a live process is in it. */
const isAbandoned = (wt: string): boolean => fs.existsSync(wt) && !fs.existsSync(path.join(wt, ".git"));
const holdsNoFile = (dir: string): boolean => fs.readdirSync(dir, { withFileTypes: true }).every((e) => e.isDirectory() && holdsNoFile(path.join(dir, e.name)));
/** An abandoned folder with no file in it: the worktree is gone, whether or not its folder can go yet. */
const isEmptyShell = (wt: string): boolean => isAbandoned(wt) && holdsNoFile(wt);

/** Why the worktree cannot go yet: uncommitted changes, or commits not in `into`; null when it can (or is gone). */
function leftover(wt: string, into: string | null): string | null {
  if (!fs.existsSync(wt) || isEmptyShell(wt)) return null;
  if (isAbandoned(wt)) return "git no longer has a worktree there, and files are left in the folder";
  const status = run(wt, "status", "--porcelain", "--untracked-files=all");
  if (!status.ok) return `git status failed: ${status.err}`;
  const changed = status.out.split(/\r?\n/).filter(Boolean).length;
  if (changed) return `${changed} uncommitted change${changed === 1 ? "" : "s"}`;
  if (!into) return "no base branch recorded for its run";
  const intoRef = baseRef(wt, into);
  if (!isAncestor(wt, "HEAD", intoRef)) {
    // board-split D63: the branch by name and how many commits, never a bare sha
    const n = Number(git(wt, "rev-list", "--count", "--end-of-options", `${intoRef}..HEAD`) ?? 0);
    return `branch ${git(wt, "rev-parse", "--abbrev-ref", "HEAD") ?? "HEAD"} has ${n} commit${n === 1 ? "" : "s"} not merged into ${targetName(wt, into)}`;
  }
  return null;
}

/** `git worktree remove`, then prune; run from the repository's git dir, never from inside the worktree. Null on success, else why. */
function removeWorktree(wt: string, repo: string): string | null {
  const r = fs.existsSync(wt) && !isEmptyShell(wt) ? run(os.tmpdir(), `--git-dir=${repo}`, "worktree", "remove", wt) : null;
  run(os.tmpdir(), `--git-dir=${repo}`, "worktree", "prune");
  if (fs.existsSync(wt) && isEmptyShell(wt)) {
    try {
      fs.rmSync(wt, { recursive: true, force: true });
    } catch {} // still held: the next sweep takes the empty folder
    return null;
  }
  return !r || r.ok ? null : r.err || "git worktree remove failed";
}

/** True when the worktree has no branch checked out: a check, which holds no work. */
const isDetached = (wt: string): boolean => git(wt, "symbolic-ref", "-q", "HEAD") === null;

/** The seat's check: its folder detached at `ref`, made or moved there. Refused when the folder holds a branch (a
 *  builder's worktree, its work kept) or is no worktree; `ref` a commit, branch or tag of the repository. */
function checkoutAt(repo: string, runId: number, seat: string, ref: string): { path: string; sha: string; made: boolean } {
  const at = worktreeDir(repo, runId, seat);
  const sha = git(repo, "rev-parse", "--verify", "-q", "--end-of-options", `${ref}^{commit}`);
  if (!sha) throw new Error(`${ref} is no commit of this repository`);
  const top = fs.existsSync(at) ? git(at, "rev-parse", "--show-toplevel") : null;
  if (top && same(top, at)) {
    if (!isDetached(at)) throw new Error(`${at} holds branch ${git(at, "rev-parse", "--abbrev-ref", "HEAD")}: a builder's worktree, never a check`);
    // a check holds no work: what the last walk left in it goes
    const moved = run(at, "checkout", "-q", "--force", "--detach", sha);
    if (!moved.ok) throw new Error(`git checkout --detach ${sha.slice(0, 8)} failed: ${moved.err}`);
    return { path: at, sha, made: false };
  }
  if (fs.existsSync(at) && fs.readdirSync(at).length) throw new Error(`${at} exists and is not a worktree: remove it, then check out again`);
  run(repo, "worktree", "prune");
  fs.mkdirSync(path.dirname(at), { recursive: true });
  const made = run(repo, "worktree", "add", "-q", "--detach", "--end-of-options", at, sha);
  if (!made.ok) throw new Error(`git worktree add --detach ${sha.slice(0, 8)} failed: ${made.err}`);
  return { path: at, sha, made: true };
}

/** Removes a check whatever it holds; a folder holding a branch is a builder's, left to its own sweep (null). */
function dropCheck(repo: string, at: string): { worktree: string; removed: boolean; why: string | null } | null {
  if (!fs.existsSync(at) || !same(git(at, "rev-parse", "--show-toplevel") ?? "", at) || !isDetached(at)) return null;
  const r = run(os.tmpdir(), `--git-dir=${repo}`, "worktree", "remove", "--force", at);
  run(os.tmpdir(), `--git-dir=${repo}`, "worktree", "prune");
  return { worktree: at, removed: r.ok, why: r.ok ? null : r.err || "git worktree remove failed" };
}

/** As `leftover`, for work that may land in any of several branches: null once one holds it, else why, said of the first. */
function leftoverOfAll(wt: string, targets: (string | null)[]): string | null {
  // a target since deleted holds nothing, and is never the one named
  const there = targets.filter((t, i) => i === targets.length - 1 || (t !== null && git(wt, "rev-parse", "--verify", "-q", "--end-of-options", baseRef(wt, t)) !== null));
  const whys = there.map((t) => leftover(wt, t));
  return whys.includes(null) ? null : whys[0];
}

/** Removes `wt` when clean and merged into one of `targets`; otherwise says why it stays. */
function sweep(wt: string, repo: string, targets: (string | null)[]): { removed: boolean; why: string | null } {
  const why = leftoverOfAll(wt, targets) ?? removeWorktree(wt, repo);
  return { removed: why === null, why };
}


/** A seat's worktree as its callers hold it: the run, the member whose link holds it open, its folder. */
type SeatRef = { run: number; member: string; worktree: string };
/** A worktree folder's owner as the board recorded it. */
export type WorktreeRecord = { run: number; open: boolean; repo: string; base: string | null };

/** The board's worktrees of one repository, `repo` its git common dir. */
export function worktrees(repo: string) {
  return {
    /** Where the seat's worktree is, without making it (G20); null when `cwd` is a worktree the board did not make. */
    place(run: number, group: string, seat: string, cwd: string): { path: string; branch: string; reused: boolean } | null {
      if (inLinkedWorktree(cwd) && !owned(worktreeOf(cwd), repo)) return null;
      const at = worktreeDir(repo, run, seat);
      return { path: at, branch: branchFor(run, group, seat), reused: fs.existsSync(at) };
    },
    /** The seat's worktree, made from `base` or reused when it is there; git runs from the repository's git dir. */
    forSeat(run: number, group: string, seat: string, base: string): { path: string; branch: string; reused: boolean } {
      return ensureWorktree(repo, repo, run, group, seat, base);
    },
    /** True when `wt` is a worktree the board made for this repository. */
    owns(wt: string | null): wt is string {
      return owned(wt, repo);
    },
    /** The branch the worktree has checked out; its short commit when detached. */
    branchOf(wt: string): string {
      return git(wt, "rev-parse", "--abbrev-ref", "HEAD") ?? "HEAD";
    },
    /** Why the seat's worktree cannot go yet (uncommitted changes, commits in none of `targets`, the run's branch last); null when it can. */
    unmerged(wt: string, targets: (string | null)[]): string | null {
      return leftoverOfAll(wt, targets);
    },
    /** The seat's check at `ref`, detached, made or moved there; throws when its folder holds a branch. */
    checkout(run: number, seat: string, ref: string): { path: string; sha: string; made: boolean } {
      return checkoutAt(repo, run, seat, ref);
    },
    /** The seat's check removed, whatever it holds; null when it has none. */
    dropCheckout(run: number, seat: string): { worktree: string; removed: boolean; why: string | null } | null {
      return dropCheck(repo, worktreeDir(repo, run, seat));
    },
    /** Every check of the run removed, at its close; the builders' worktrees are left to their own sweep. */
    dropRunCheckouts(run: number): { worktree: string; removed: boolean; why: string | null }[] {
      return worktreeDirs([repo])
        .filter((d) => same(path.dirname(d), path.join(worktreesRoot(repo), String(run))))
        .map((d) => dropCheck(repo, d))
        .filter((o): o is NonNullable<typeof o> => o !== null);
    },
    /** Stops the seat's link (Windows refuses to remove a folder a live process is in), then removes the worktree once
     *  clean and merged into one of `targets`; otherwise says why it stays. */
    release(seat: SeatRef, targets: (string | null)[]): { removed: boolean; why: string | null } {
      stopLinks(seat.run, [seat.member]);
      return sweep(seat.worktree, repo, targets);
    },
  };
}

/** `worktree prune`: every worktree folder of each repository, judged by the board's record of it (null: no member of
 *  any run joined from it); removed once its run is closed and it is clean and merged, else kept with why. */
export function sweepAll(repos: Iterable<string>, recordOf: (dir: string) => WorktreeRecord | null): { worktree: string; removed: boolean; why: string | null }[] {
  return worktreeDirs(repos).map((dir) => {
    const w = recordOf(dir);
    if (!w) return { worktree: dir, removed: false, why: "no member of any run joined from it" };
    if (w.open) return { worktree: dir, removed: false, why: `run ${w.run} is open` };
    return { worktree: dir, ...sweep(dir, w.repo, [w.base]) };
  });
}

