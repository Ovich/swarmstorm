// `checkout`: a seat's check, its own worktree detached at the commit it checks (a verifier walking a merged sha, the
// orchestrator re-running a done-when), made or moved by the code pack in the board's worktrees folder, never beside the
// repository; end and the run's close remove it.
import type { Participant } from "../../../contract/board.ts";
import { CODE_WORDING } from "../../answer/index.ts";
import type { VerbContext } from "../../context.ts";
import { fail } from "../../fail.ts";
import { packVerb } from "../../pack-calls.ts";
import { fwd } from "../../paths.ts";

export async function checkoutVerb(ctx: VerbContext, p: Participant): Promise<void> {
  const ref = ctx.args.positional[0] ?? fail(CODE_WORDING.checkoutWhich);
  const out = (await packVerb(ctx, p, "checkout", { ref })) as { path: string; sha: string; made: boolean };
  const at = fwd(out.path);
  ctx.emit({ worktree: at, sha: out.sha, made: out.made }, CODE_WORDING.checkedOut(at, out.sha, out.made));
}
