// `resume`: with a message it lifts the run's pause; with none it takes the run back up, whatever state it was left in:
// closed, archived by the board after a day idle, or open and cut off by a restart or a crash. What the board kept says
// where each seat stands, so the orchestrator launches the agents the answer names and rebuilds nothing. `reopen` is its
// earlier name, kept for the skills of this major (AGENTS rule 18).
import type { RosterEntry } from "../../../board/board.ts";
import { LOST_MS } from "../../../board/members/liveness.ts";
import { CODE_WORDING, orchestratorsLines, shellWord, WORDING } from "../../answer/index.ts";
import type { VerbContext } from "../../context.ts";
import { fail } from "../../fail.ts";
import { phaseSuffix } from "../../lines.ts";
import { unmergedOf } from "../../pack-calls.ts";
import { writeOrchestratorSeats } from "../../paths.ts";
import { liftPause } from "./pause.ts";

export async function resumeVerb(ctx: VerbContext): Promise<void> {
  const message = ctx.args.positional.join(" ");
  if (message.trim()) {
    const p = await ctx.caller();
    if (p.seat === "orchestrator") ctx.tellLinkToStart(ctx.asJson ? console.error : console.log);
    return liftPause(ctx, p, message);
  }
  const p = (await ctx.placedCaller()) ?? fail(CODE_WORDING.whoIsCalling);
  await takeUp(ctx, ctx.args.has("--run") ? ctx.runArg() : p.run);
}

export const reopenVerb = (ctx: VerbContext): Promise<void> => takeUp(ctx, ctx.runArg());

async function takeUp(ctx: VerbContext, run: number): Promise<void> {
  const project = (await ctx.board.repos()).find((s) => s.runs.some((r) => r.run === run));
  const found = project?.runs.find((r) => r.run === run) ?? fail(WORDING.reopenGone(run, ctx.cli));
  const { group } = found;
  const orchestrator = `${group}/orchestrator`;
  if (!found.open) {
    // board-split#D58: one open run per group, and --as <group>/<seat> names the group's latest run
    const open = project!.runs.find((r) => r.group === group && r.open);
    if (open) fail(WORDING.reopenGroupOpen(group, open.run, ctx.cli));
    const later = project!.runs.filter((r) => r.group === group && r.run > run).at(-1);
    if (later) fail(WORDING.reopenNotLatest(run, group, later.run, WORDING.resumeRun(ctx.cli, shellWord(orchestrator))));
  }
  await ctx.orchestratorOf("resume", run, (as) => WORDING.resumeRun(ctx.cli, as));
  if (!found.open) await ctx.board.reopenRun(run);

  const now = (await ctx.runOf(run)) ?? fail(WORDING.reopenGone(run, ctx.cli));
  const { members, up } = await settledMembers(ctx, run, now.repo);
  const seats = await Promise.all(
    now.seats.map(async ({ id }) => {
      const m = members.find((r) => r.seat === id);
      const state = !m ? ("none" as const) : m.state === "lost" || m.state === "away" ? m.state : ("running" as const);
      const unmerged = state === "running" ? null : await unmergedOf(ctx, `${group}/${id}`, now.repo);
      return { seat: id, state, task: m?.task ?? null, unmerged };
    }),
  );
  const toFill = seats.filter((s) => s.state !== "running").map((s) => s.seat);
  const linked = up.has(orchestrator);
  const as = shellWord(orchestrator);
  const link = ctx.startLinkLine({ name: orchestrator, run });
  const orchestrators = orchestratorsLines(await ctx.board.runs(), ctx.cli, writeOrchestratorSeats, run);
  const lines = [
    found.open ? WORDING.takenUp(run, phaseSuffix(now.phase, await ctx.board.phaseProgress(run))) : WORDING.reopened(run),
    now.paused == null ? null : WORDING.stillPaused(run, WORDING.pauseWhy(now.pausedPerson, now.paused), ctx.cli, as),
    linked ? WORDING.orchestratorLinkUp : link,
    WORDING.listenOnceLinked(WORDING.wait(ctx.cli, as)),
    ...seats.map((s) => {
      const unmerged = s.unmerged && CODE_WORDING.unmergedFact(s.unmerged.branch, s.unmerged.left);
      if (s.state === "running") return WORDING.seatRunning(s.seat);
      // the open task and the work not merged decide, never `away` alone: a task posted once the link was down leaves it away
      if (s.state === "lost" || s.task !== null || unmerged) return WORDING.seatOwing(s.seat, s.state, s.task === null ? null : WORDING.readTask(ctx.cli, s.task), unmerged);
      // a seat nobody holds and no work waits in: the join line below names it, nothing more to say
      return s.state === "away" ? WORDING.seatIdle(s.seat) : null;
    }),
    toFill.length ? WORDING.seatsJoin(toFill, WORDING.seatJoin(ctx.cli, run, shellWord(group), shellWord("taking the seat back up"))) : null,
    ...orchestrators,
  ].filter((l): l is string => l !== null);
  ctx.emit({ run, state: "open", group, link, linked, paused: now.paused, seats: now.seats.map((s) => s.id), members: seats, orchestrators }, lines.join("\n"));
}

/** How long past LOST_MS a member's state is waited for: the server's own start and its tick. */
const SETTLE_SLACK_MS = 5_000;
const LOOK_EVERY_MS = 1_000;

/** The run's members once each is known up or gone. A board server just started, as after the machine's restart, says
 *  nobody is lost for LOST_MS, while links reconnect: read then, every dead member would pass for running. `up`: whose
 *  link answers, its last sign of life moving between two reads. */
async function settledMembers(ctx: VerbContext, run: number, repo: string): Promise<{ members: RosterEntry[]; up: Set<string> }> {
  const until = Date.now() + LOST_MS + SETTLE_SLACK_MS;
  const sign = new Map<string, number>();
  const up = new Set<string>();
  for (let looks = 1; ; looks++) {
    const members = (await ctx.board.roster(repo)).filter((m) => m.run === run);
    for (const m of members) {
      if (m.aliveAt === null) continue;
      if (m.aliveAt > (sign.get(m.name) ?? Infinity)) up.add(m.name);
      sign.set(m.name, m.aliveAt);
    }
    const unknown = members.some((m) => m.seat !== "orchestrator" && !up.has(m.name) && m.state !== "lost" && m.state !== "away");
    if ((looks > 1 && !unknown) || Date.now() >= until) return { members, up };
    await new Promise((resolve) => setTimeout(resolve, LOOK_EVERY_MS));
  }
}
