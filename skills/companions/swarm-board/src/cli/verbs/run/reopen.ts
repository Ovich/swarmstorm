// `reopen`: a closed run taken back up by its orchestrator, most often one the board archived after a day idle. Its
// members stay ended; the answer gives the orchestrator its link and each seat the join that takes its place back.
import { orchestratorsLines, shellWord, WORDING } from "../../answer/index.ts";
import type { VerbContext } from "../../context.ts";
import { fail } from "../../fail.ts";
import { writeOrchestratorSeats } from "../../paths.ts";

export async function reopenVerb(ctx: VerbContext): Promise<void> {
  const run = ctx.runArg();
  const project = (await ctx.board.repos()).find((s) => s.runs.some((r) => r.run === run));
  const closed = project?.runs.find((r) => r.run === run) ?? fail(WORDING.reopenGone(run, ctx.cli));
  if (closed.open) fail(WORDING.reopenOpen(run));
  const group = closed.group;
  const orchestrator = shellWord(`${group}/orchestrator`);
  // board-split#D58: one open run per group, and --as <group>/<seat> names the group's latest run
  const open = project!.runs.find((r) => r.group === group && r.open);
  if (open) fail(WORDING.reopenGroupOpen(group, open.run, ctx.cli));
  const later = project!.runs.filter((r) => r.group === group && r.run > run).at(-1);
  if (later) fail(WORDING.reopenNotLatest(run, group, later.run, WORDING.reopenRun(ctx.cli, later.run, orchestrator)));
  await ctx.orchestratorOf("reopen", run, (as) => WORDING.reopenRun(ctx.cli, run, as));
  const reopened = await ctx.board.reopenRun(run);
  // the orchestrator's link, as at open: from now on how its verbs reach the board (D29, D32)
  const link = ctx.startLinkLine({ name: `${group}/orchestrator`, run });
  const seatIds = reopened.seats.map((s) => s.id);
  const seatsJoin = seatIds.length ? WORDING.seatsJoin(seatIds, WORDING.seatJoin(ctx.cli, run, shellWord(group), shellWord("back after the reopen"))) : null;
  // the orchestrator left the orchestrators board at the close: registered again as at open
  const orchestrators = orchestratorsLines(await ctx.board.runs(), ctx.cli, writeOrchestratorSeats, run);
  const lines = [WORDING.reopened(run), link, seatsJoin, ...orchestrators].filter((l): l is string => l !== null);
  ctx.emit({ run, state: "open", group, link, seats: seatIds, orchestrators }, lines.join("\n"));
}
