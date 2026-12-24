// The feedback question, put to a member at most once an hour whatever asks it: at its merge, and under a failed call.
import path from "node:path";
import { DATA_ROOT } from "../host/home.ts";
import { dueHourly } from "../host/hourly.ts";
import { feedbackQuestion } from "./answer/index.ts";
import type { VerbContext } from "./context.ts";

/** The question for `member` (`<group>/<seat>`), null when it was asked within the hour or there is no such tool. */
export function askFeedback(ctx: VerbContext, member: string): string | null {
  const [question] = feedbackQuestion(ctx.cli, member.slice(member.lastIndexOf("/") + 1));
  return question && dueHourly(path.join(DATA_ROOT, "feedback-offered.json"), member) ? question : null;
}
