// The notes agents left about swarmstorm itself (`swarmstorm feedback`), read from their log for the Feedback page and
// for the command's own list, report and close.
import fs from "node:fs";
import { feedbackLogFile } from "swarm-board/src/host/home.ts";
import type { FeedbackNote, FeedbackResponse } from "../contract/api.ts";

/** A line closing a note. The log is only ever added to, so agents write at once and lose nothing. */
export interface NoteClosed {
  closes: number;
  at: string;
  why: string;
}

/** What a line of the log holds, or null when it is none of the tool's (cut short, edited by hand). */
function lineOf(line: string): Omit<FeedbackNote, "n" | "closed"> | NoteClosed | null {
  try {
    const l = JSON.parse(line) as (Partial<FeedbackNote> & Partial<NoteClosed>) | null;
    if (typeof l?.at !== "string") return null;
    if (typeof l.closes === "number") return { closes: l.closes, at: l.at, why: String(l.why ?? "") };
    if (typeof l.text !== "string") return null;
    return { at: l.at, kind: String(l.kind ?? "friction"), from: l.from ? String(l.from) : null, version: String(l.version ?? ""), platform: String(l.platform ?? ""), node: String(l.node ?? ""), text: l.text };
  } catch {
    return null;
  }
}

/** The package's command at the major of `version`, as the skills write it; its newest release when none is known. */
export const packageCommand = (version: string | undefined): string => `npx -y swarmstorm@${/^\d+/.exec(version ?? "")?.[0] ?? "latest"}`;

/** Every note, the latest first, and the log they are in. */
export function readFeedback(dataRoot: string): Omit<FeedbackResponse, "cli"> {
  const file = feedbackLogFile(dataRoot);
  let log = "";
  try {
    log = fs.readFileSync(file, "utf8");
  } catch {
    // no note yet
  }
  const notes: FeedbackNote[] = [];
  for (const line of log.split("\n").map(lineOf)) {
    if (line === null) continue;
    if ("closes" in line) {
      const note = notes[line.closes - 1];
      if (note) note.closed = { at: line.at, why: line.why };
    } else notes.push({ n: notes.length + 1, ...line, closed: null });
  }
  return { file, notes: notes.reverse() };
}
