// Which files two worktrees each changed themselves, to different ends. A member rebased on another's branch, or that
// merged or took it over, has the other's files as changes of its own branch; it changed none of them. So each file is
// read against the last commit the two had in common, as git does to merge them, commits since rewritten included.
// It is asked only of files two members hold and nobody was told of, and git runs again only once one of them moved.
import fs from "node:fs";
import path from "node:path";
import { git, gitAnswer } from "./git.ts";

/** How many of a worktree's latest positions are looked through for the commit another took from it. */
const POSITIONS = 200;

const read = (file: string): string | null => {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
};
/** A file as it stands, without reading it: changes whenever it is written. */
const stampOf = (file: string): string => {
  try {
    const s = fs.lstatSync(file);
    return `${s.size} ${s.mtimeMs} ${s.ino}`;
  } catch {
    return "none";
  }
};

/** A worktree's own git folder, its `.git` being that folder or a file naming it; null when it is none. */
function gitDirOf(dir: string): string | null {
  const at = path.join(dir, ".git");
  const named = /^gitdir: (.+?)\s*$/.exec(read(at) ?? "")?.[1];
  return named ? path.resolve(dir, named) : fs.existsSync(at) ? at : null;
}

/** Whether a rebase, a merge or a cherry-pick is under way in `dir`: its files are half another's. */
export function takingCodeIn(dir: string): boolean {
  const at = gitDirOf(dir);
  return !!at && ["rebase-merge", "rebase-apply", "MERGE_HEAD", "CHERRY_PICK_HEAD"].some((x) => fs.existsSync(path.join(at, x)));
}

const headLog = (dir: string): string => path.join(gitDirOf(dir) ?? dir, "logs", "HEAD");

/** The commits `dir` stood on, the latest first. */
function positions(dir: string): string[] {
  const shas = (read(headLog(dir)) ?? "").split("\n").map((l) => l.split(" ")[1]).filter((x): x is string => /^[0-9a-f]{40,64}$/.test(x ?? ""));
  return [...new Set(shas.reverse())].slice(0, POSITIONS);
}

/** The last commit of `dir`'s branch that `other` stood on or came by; null when git finds none. */
function takenFrom(dir: string, other: string): string | null {
  const theirs = positions(other);
  return theirs.length ? git(dir, "merge-base", "HEAD", ...theirs) : null;
}

/** The paths git lists, or null when it fails. */
function listed(dir: string, ...argv: string[]): string[] | null {
  const r = gitAnswer(dir, "--no-optional-locks", ...argv);
  return r.status === 0 ? r.stdout.split("\0").filter(Boolean) : null;
}

/** `ask`, each question put once. */
function once<T>(answers: Map<string, T>): (key: string, ask: () => T) => T {
  return (key, ask) => {
    if (!answers.has(key)) {
      if (answers.size > 500) answers.clear();
      answers.set(key, ask());
    }
    return answers.get(key)!;
  };
}

/** Whether the file has the same bytes in both worktrees, or is in neither. */
function sameContent(a: string, b: string, rel: string): boolean {
  const [fa, fb] = [path.join(a, rel), path.join(b, rel)];
  try {
    const [sa, sb] = [fa, fb].map((f) => fs.lstatSync(f, { throwIfNoEntry: false }));
    if (!sa || !sb) return !sa && !sb;
    return sa.isFile() && sb.isFile() && sa.size === sb.size && fs.readFileSync(fa).equals(fs.readFileSync(fb));
  } catch {
    return false;
  }
}

/** Of `rels`, changed in the worktrees `a` and `b`, those each of the two changed itself and differently. `others`: the
 *  worktrees changing any of them too, whose code either may have taken. What git cannot answer counts as changed. */
export type BothChanged = (a: string, b: string, rels: string[], others: string[]) => string[];

export function bothChangedReader(): BothChanged {
  const known = new Map<string, { stamp: string; answer: string[] }>();
  // moves only with a worktree's commits, where the files move with every edit
  const taken = once(new Map<string, string | null>());
  return (a, b, rels, others) => {
    if (!gitDirOf(a) || !gitDirOf(b)) return rels;
    const stamp = JSON.stringify([rels, others, [a, b, ...others].map((d) => stampOf(headLog(d))), [a, b].map((d) => rels.map((r) => stampOf(path.join(d, r))))]);
    const key = `${a}\0${b}`;
    const before = known.get(key);
    if (before?.stamp === stamp) return before.answer;
    let left = rels.filter((rel) => !sameContent(a, b, rel));
    const paths = once(new Map<string, string[] | null>());
    /** The paths of `dir` that differ from `commit`, untracked files included; null when git fails. */
    const changedSince = (dir: string, commit: string): Set<string> | null => {
      const differ = paths(`${dir}\0${commit}`, () => listed(dir, "diff", "--name-only", "--no-renames", "-z", "--end-of-options", commit));
      const untracked = paths(dir, () => listed(dir, "ls-files", "--others", "--exclude-standard", "-z"));
      return differ && untracked && new Set([...differ, ...untracked]);
    };
    /** Drops what one of `dirs` has as in the last commit `dir` took from `from`. */
    const dropTaken = (dir: string, from: string, dirs: string[]): void => {
      const commit = left.length ? taken([dir, from].flatMap((d) => [d, stampOf(headLog(d))]).join("\0"), () => takenFrom(dir, from)) : null;
      for (const d of commit ? dirs : []) {
        const changed = changedSince(d, commit!);
        if (changed) left = left.filter((rel) => changed.has(rel));
      }
    };
    dropTaken(a, b, [a, b]);
    dropTaken(b, a, [a, b]);
    for (const other of others) for (const d of [a, b]) dropTaken(d, other, [d]);
    if (known.size > 500) known.clear();
    known.set(key, { stamp, answer: left });
    return left;
  };
}
