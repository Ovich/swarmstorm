// The code pack's entry (board-split#D1, D18): claims, merges and worktrees, the verbs a worker of a code run has.
// Its tables are the claims store (D20), its claims the member's worktree changes (spec §7); its worktrees are made
// at join, in the board server, before any transaction opens (D19); its end refuses work not merged and removes the worktree after (D38).
import fs from "node:fs";
import path from "node:path";
import type { Conflicts, Participant } from "../../contract/board.ts";
import { baseAt } from "../../host/git.ts";
import type { Pack, PackCtx, PackRefusal, PackVerbInput, PackWrite } from "../types.ts";
import { type Claims, claimsOf } from "./claims.ts";
import { codeSnapshotOf, heldOf } from "./snapshot.ts";
import { forgetMemberRows, migrateCodeTables } from "./schema.ts";
import { CODE_EVENTS, MERGE_LOCK } from "../../contract/code.ts";
import { sweepAll, worktrees, type WorktreeRecord } from "./worktrees.ts";

const slashed = (p: string): string => p.split("\\").join("/");

/** The member's board worktree, when the board made it and it is there; null otherwise. */
const ownWorktree = (member: Participant): string | null => {
  const seatTrees = worktrees(member.repo);
  return seatTrees.owns(member.place) && fs.existsSync(member.place) ? slashed(member.place) : null;
};

/** Makes the member's worktree when its join only named it (G20): a member that never claims or merges gets none.
 *  A git failure is a refusal fact; nothing is written (D19). */
function makeWorktree(verb: string, member: Participant, input: PackVerbInput, ctx: PackCtx): PackRefusal | { made: boolean } {
  if (!member.place || !worktrees(member.repo).owns(member.place) || fs.existsSync(member.place)) return { made: false };
  const base = ctx.base ?? (typeof input.cwd === "string" ? baseAt(input.cwd) : null);
  if (!base) return { refused: { reason: "git", verb, detail: `${member.name}: no base to make the worktree from` } };
  try {
    worktrees(member.repo).forSeat(ctx.run, ctx.group, member.seat, base);
    return { made: true };
  } catch (e) {
    return { refused: { reason: "git", verb, detail: (e as Error).message } };
  }
}

/** The code pack's tables, as the board hands them in the run's context (D20). */
const tablesOf = (ctx: PackCtx): Claims => ctx.tables;

/** Where the member's work may have landed: the branches its run merged into (a train), then the run's own. */
const targetsOf = (member: Participant, ctx: PackCtx): (string | null)[] => [...tablesOf(ctx).mergeTargets(member.run).filter((b) => b !== ctx.base), ctx.base];

/** A member's verb on the claims tables, its input as the CLI sends it; the call is counted under `countedAs`. */
const tableWrite = (countedAs: string | null, apply: (claims: Claims, member: Participant, input: PackVerbInput) => unknown, progress = false): PackWrite => ({
  countedAs,
  progress,
  apply: (member, input, ctx) => apply(tablesOf(ctx), member, input),
});
const optional = <T>(v: unknown): T | undefined => (v === null || v === undefined ? undefined : (v as T));

/** The claims verbs a member calls through `packCall` (board-split T11, D9): the core's transaction around each. */
const CLAIM_WRITES: Record<string, PackWrite> = {
  // spec §7: the member's link's changed set, not a call of its own
  changes: tableWrite(null, (c, m, i) => c.setHoldings(m, i.files as string[])),
  // its link's heartbeat: an overlap that has lasted is told now, no change of the worktree needed
  overlaps: tableWrite(null, (c, m) => c.tellOverlaps(m)),
  "lock-merge": tableWrite("lockMerge", (c, m, i) => c.lockMerge(m, optional<string>(i.onto), optional<number>(i.reflogMark), optional<string[]>(i.files))),
  // merge-lock, delivering: a merge that stopped short (a conflict, a refused rebase) gives the lock back, naming who waited
  "release-merge-lock": tableWrite(null, (c, m) => c.releaseLockOfLost(m)),
  merged: tableWrite("merged", (c, m, i) => c.merged(m, String(i.sha), i.files as string[], optional<Conflicts>(i.conflicts)), true),
};

export const codePack: Pack = {
  name: "code",
  verbs: ["join", "merge-lock", "merged", "flag", "conflicts", "guides", "checkout"].map((name) => ({ name })),
  // a check's worktree is any seat's of a code run, a verifier's included, whose own pack is none
  everyMember: ["checkout"],
  // from any run, an agreement or endorsement about a path the member holds is for it too (D26, plan D2)
  alsoFor: (member, message, ctx) =>
    (message.kind === "agreement" || message.kind === "endorsement") && message.about != null && tablesOf(ctx).holderNames(member.repo, message.about).includes(member.name),
  // an agreement with no party named binds the file's other holders (F25)
  defaultParties: (about, ctx) => tablesOf(ctx).holderNames(ctx.repo, about),
  // board-fixes#D4: on a code run a done or a leave that is no merge says so
  awaitedWording: (cause) => (cause === CODE_EVENTS.merged.name ? cause : cause === "done" ? "done, nothing merged" : `${cause} without merging`),
  // a member holding a claim or the merge lock is mid-work, never idle
  busy: (member, ctx) => tablesOf(ctx).holdsAny(member),
  // holding the merge lock, the member is merging (D36), whatever its core state says
  memberFact: (member, ctx) => (tablesOf(ctx).heldMergeLock(member) ? "merging" : null),
  // board-split V-26: a member refused the merge lock and waiting for it is queued, as a named lock's waiter
  lockQueue: (member, ctx) => {
    if (tablesOf(ctx).heldMergeLock(member)) return null;
    const holder = tablesOf(ctx).mergeLockQueuedBehind(member);
    return holder ? { queuedBehind: holder, lock: "merge" } : null;
  },

  // the code tables' DDL and an older store's upkeep, then the store over them (D20)
  openTables: (deps) => {
    migrateCodeTables(deps.db);
    return claimsOf(deps);
  },
  snapshot: (deps, repo, people, orchestratorSeat) => codeSnapshotOf(deps, repo, people, orchestratorSeat),
  held: (db, member) => heldOf(db, member),
  // the pack keeps nothing by run: its rows are a member's
  forget: (db, scope) => {
    if ("member" in scope) forgetMemberRows(db, scope.member);
  },
  writes: CLAIM_WRITES,

  run(verb, member, input, ctx, tables) {
    switch (verb) {
      // where a joining seat's worktree goes, named and not made (G20)
      case "place":
        return ctx ? worktrees(ctx.repo).place(ctx.run, ctx.group, String(input.seat), String(input.cwd)) : null;
      // spec §7: the worktree is made at join (§8: still by the pack, in the server)
      case "join":
      case "merge-lock":
        return member && ctx ? makeWorktree(verb, member, input, ctx) : { made: false };
      // the merge lock the member holds, read for merged's replay (D33, D36); never counted
      case "held-merge-lock":
        return member && ctx ? tablesOf(ctx).heldMergeLock(member) : null;
      // a check: the seat's folder detached at the commit it checks, or removed (`drop`, at its end)
      case "checkout": {
        if (!member || !ctx) return null;
        try {
          return input.drop ? worktrees(ctx.repo).dropCheckout(ctx.run, member.seat) : worktrees(ctx.repo).checkout(ctx.run, member.seat, String(input.ref));
        } catch (e) {
          return { refused: { reason: "git", verb, detail: (e as Error).message } };
        }
      }
      // the worktrees members joined from, of the run given or every run
      case "worktrees":
        return tables.seatWorktrees(typeof input.run === "number" ? input.run : undefined);
      // a run's close: its worktrees go once clean and merged, each seat's link stopped first
      case "close": {
        const trees = tables.seatWorktrees(Number(input.run)).filter((w) => worktrees(w.repo).owns(w.worktree) && fs.existsSync(w.worktree));
        const released = trees.map((w) => ({ worktree: slashed(w.worktree), member: w.member, ...worktrees(w.repo).release({ run: w.run, member: w.member, worktree: w.worktree }, [w.base]) }));
        // the run's checks go whatever they hold: no work is ever in one
        const checks = ctx ? worktrees(ctx.repo).dropRunCheckouts(Number(input.run)).map((c) => ({ ...c, worktree: slashed(c.worktree), member: `${ctx.group}/${path.basename(c.worktree)}` })) : [];
        return [...released, ...checks];
      }
      // `worktree prune`: every worktree folder of each repository the board knows, judged by its latest record
      case "prune": {
        const known = tables.seatWorktrees();
        const repos = [...new Set([...known.map((k) => k.repo), ...(input.repos as string[])])];
        const fold = (s: string) => (process.platform === "win32" ? path.resolve(s).toLowerCase() : path.resolve(s));
        const recordOf = (dir: string): WorktreeRecord | null => known.filter((k) => fold(k.worktree) === fold(dir)).at(-1) ?? null;
        return sweepAll(repos, recordOf).map((o) => ({ ...o, worktree: slashed(o.worktree) }));
      }
      // the branches the run merged into, its own included when merged into: what a link reads its changes against
      case "change-targets":
        return member && ctx ? tablesOf(ctx).mergeTargets(member.run) : [];
      // board-split D59, D63: the member's branch and what it holds not merged; null when all is merged
      case "unmerged": {
        if (!member || !ctx) return null;
        const mine = ownWorktree(member);
        const targets = targetsOf(member, ctx);
        const left = mine ? worktrees(member.repo).unmerged(mine, targets) : null;
        return mine && left ? { branch: worktrees(member.repo).branchOf(mine), left, onto: targets[0] } : null;
      }
      default:
        return null;
    }
  },

  beforeEnd(member, ctx) {
    const mine = ownWorktree(member);
    const targets = targetsOf(member, ctx);
    const left = mine ? worktrees(member.repo).unmerged(mine, targets) : null;
    return mine && left ? { reason: "unmerged", worktree: mine, left, base: targets[0] } : null;
  },

  onJoin(member, ctx, declared) {
    // a re-join starts the seat's record fresh: merged since this join only (D66)
    tablesOf(ctx).seated(member);
    return {};
  },

  onEnded(member, ctx) {
    // a held lock released by the end frees whoever was refused it (D65); its claims go with it
    const waiters = tablesOf(ctx).lockWaitersFreedBy(member);
    tablesOf(ctx).releaseAll(member.id);
    return {
      note: waiters.length ? `the merge lock is free: ${waiters.map((n) => `@${n}`).join(" ")}` : null,
      mentions: waiters,
      lastDoing: tablesOf(ctx).mergedSinceJoin(member.id) ? "merged and ended" : "ended",
    };
  },

  onLost(member, ctx) {
    // board-split D59: a lost holder's merge lock is released at once; its work stays on its branch
    const freed = tablesOf(ctx).releaseLockOfLost(member);
    return freed ? { unlocked: MERGE_LOCK, body: `the merge lock is free: its holder ${member.name} is lost, its work not merged stays on its branch`, mentions: freed.waiters } : null;
  },

  afterEnd(member, ctx) {
    const mine = ownWorktree(member);
    if (!mine) return {};
    // its link goes first, inside release: Windows holds a folder a live process is in
    const why = worktrees(member.repo).release({ run: member.run, member: member.name, worktree: mine }, targetsOf(member, ctx)).why;
    return { worktree: mine, removed: why === null, why };
  },
};
