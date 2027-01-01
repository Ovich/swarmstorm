// `tell`: the session a run was handed from, which holds no seat, reaching the run's orchestrator however busy it is:
// the message wakes its listener, in a pause too, and waits for it when no agent holds the seat.
import fs from "node:fs";
import { seqLine } from "../../format.ts";
import { shellWord, WORDING } from "../../answer/index.ts";
import type { VerbContext } from "../../context.ts";
import { fail } from "../../fail.ts";

export async function tellVerb(ctx: VerbContext): Promise<void> {
  const run = ctx.runArg();
  const file = ctx.args.flag("--file");
  const body = (file ? fs.readFileSync(file, "utf8") : ctx.args.positional.join(" ")).trim() || fail("tell: nothing to say");
  const found = (await ctx.runOf(run)) ?? fail(WORDING.tellNoRun(run, WORDING.status(ctx.cli)));
  const m = await ctx.board.tell(run, body);
  const orchestrator = `${found.group}/orchestrator`;
  const state = (await ctx.board.roster(found.repo)).find((r) => r.name === orchestrator)?.state ?? "lost";
  const gone = state === "lost" || state === "away";
  const next = gone ? WORDING.tellGone(orchestrator, WORDING.resumeRun(ctx.cli, shellWord(orchestrator))) : WORDING.tellReached(orchestrator);
  ctx.emit({ seq: m.seq, run, to: orchestrator, state, next }, () => {
    console.log(seqLine(m));
    console.log(next);
  });
}
