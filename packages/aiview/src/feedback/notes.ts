// The notes agents left about swarmstorm itself (`swarmstorm feedback`), read from their log for the Feedback page.
import fs from "node:fs";
import { feedbackLogFile } from "swarm-board/src/host/home.ts";
import type { FeedbackNote, FeedbackResponse } from "../contract/api.ts";

/** A line of the log, or null when it is none of the tool's (cut short, edited by hand). */
function noteOf(line: string): FeedbackNote | null {
  try {
    const n = JSON.parse(line) as Partial<FeedbackNote> | null;
    if (typeof n?.at !== "string" || typeof n.text !== "string") return null;
    return { at: n.at, kind: String(n.kind ?? "friction"), from: n.from ? String(n.from) : null, version: String(n.version ?? ""), platform: String(n.platform ?? ""), node: String(n.node ?? ""), text: n.text };
  } catch {
    return null;
  }
}

/** Every note, the latest first, and the log they are in. */
export function readFeedback(dataRoot: string): FeedbackResponse {
  const file = feedbackLogFile(dataRoot);
  let log = "";
  try {
    log = fs.readFileSync(file, "utf8");
  } catch {
    // no note yet
  }
  return { file, notes: log.split("\n").map(noteOf).filter((n) => n !== null).reverse() };
}
