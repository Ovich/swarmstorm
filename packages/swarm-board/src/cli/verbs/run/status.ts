import { SQLITE_PATH } from "../../../store/home.ts";
import { DATA_ROOT } from "../../../host/home.ts";
import { CODE_WORDING, orchestratorsLines, WORDING } from "../../answer/index.ts";
import type { VerbContext } from "../../context.ts";
import { heldLine, phaseSuffix, stateAndContextLine } from "../../lines.ts";
import { projectNameOf, writeOrchestratorSeats } from "../../paths.ts";
import { mergeLocksHeld } from "../../pack-calls.ts";

export async function statusVerb(ctx: VerbContext): Promise<void> {
  const runs = await ctx.board.runs();
  // each member's worktree, null for a seat or an orchestrator (D64)
  // run-restart#D2, D4, D18: what each member's worktree holds not merged, as the code pack says it to done, end and join
  const unmergedOf = async (member: string, worktree: string | null, repo: string | null) => {
    if (!worktree) return null;
    const p = await ctx.board.participant(member, repo);
    if (!p) return null;
    try {
      return (await ctx.board.packCall(p, "unmerged", {})) as { branch: string; left: string; onto: string | null } | null;
    } catch {
      // run-restart#D5: one member's failed read leaves its line out, never the rest of status
      return null;
    }
  };
  const membersOf = async (r: (typeof runs)[number]) =>
    Promise.all(
      (await ctx.board.roster(r.repo))
        .filter((m) => m.run === r.id)
        .map(async (m) => ({ name: m.name, nick: m.nick, worktree: m.worktree, state: m.state, activity: m.activity, context: m.context, progressAt: m.progressAt, aliveAt: m.aliveAt, files: m.held, unmerged: await unmergedOf(m.name, m.worktree, r.repo) })),
    );
  const cli = ctx.cli;
  const open = await Promise.all(
    runs.map(async (r) => {
      // a run idle a day is archived by the board on its own (runs.ts archiveIdle)
      const lastActivity = await ctx.board.lastActivity(r.id);
      return { run: r.id, kind: r.kind, protocol: r.protocol ?? null, authority: r.authority, group: r.plan, title: r.title, phase: r.phase, progress: await ctx.board.phaseProgress(r.id), members: await membersOf(r), lastActivity };
    }),
  );
  const merge = await mergeLocksHeld(ctx);
  // each open run not yet seated on its project's orchestrators board, with the command registering it
  const orchestrators = orchestratorsLines(runs, cli, writeOrchestratorSeats);
  ctx.emit({ home: DATA_ROOT, sqlite: SQLITE_PATH, runs: runs.length, open, mergeLocks: merge, orchestrators }, () => {
    console.log(`home    ${DATA_ROOT}`);
    console.log(`sqlite  ${SQLITE_PATH}`);
    const projectName = projectNameOf();
    for (const m of merge) console.log(`lock    ${CODE_WORDING.mergeLockLine(projectName(m.project), m.holder, m.since, m.waiters)}`);
    if (!runs.length) console.log("no open run");
    for (const [i, r] of runs.entries()) {
      console.log(`run ${r.id}  ${r.kind}  ${r.plan}  ${r.title}${WORDING.authorityShown(r.authority)}${phaseSuffix(r.phase, open[i].progress)}${WORDING.runPausedShown(r.paused, r.pausedPerson)}  ${projectName(r.repo)}`);
      for (const s of r.seats) console.log(`  ${s.id} ${WORDING.seatState(s.state)}${s.role ? `  ${s.role}` : ""}${s.blockers.length ? `  blocked by ${s.blockers.join(", ")}` : ""}`);
      for (const m of open[i].members) {
        const files = heldLine(m.files);
        console.log(`  ${m.name}  ${stateAndContextLine(m, true)}${files ? `  files: ${files}` : ""}`);
        if (m.unmerged) console.log(CODE_WORDING.unmergedAtStatus(CODE_WORDING.unmergedFact(m.unmerged.branch, m.unmerged.left)));
      }
    }
    for (const line of orchestrators) console.log(line);
  });
}
