// A command as the answer module prints it (product-shape#D20): its type, how one word of it is quoted, and the note
// every foreground wait carries. The leaf of the answer module: wording.ts and each feature's wording build on it.
import { FOREGROUND_WAIT_MS } from "../../contract/events.ts";
export const FOREGROUND_NOTE = `it holds ${FOREGROUND_WAIT_MS / 1000} s, as Claude Code detaches a foreground command that runs past 180 s; run it again when it returns empty`;

/** A command as printed: the words joined, ready to copy. */
export type Command = string;

/** A verb's entry in VERB_USAGE (usage.ts): its help lines, and the corrected form an argument error offers to copy,
 *  `as` the caller's --as. */
export type VerbUsage = { lines: (cli: Command) => readonly string[]; example?: (as: string) => string };

/** A POSIX shell word, double-quoted when it holds anything else than plain characters: a command runs as printed. */
export const shellWord = (w: string): string => (/^[\w@%+=:,./-]+$/.test(w) ? w : `"${w.replace(/(["\\$`])/g, "\\$1")}"`);

/** The package's `feedback` tool, a note about swarmstorm itself, as `seat` runs it: as `cli` runs, its data home
 *  included; null in a checkout, which has no such tool built. */
const feedbackCommand = (cli: Command, seat: string): Command | null =>
  process.env.SWARMSTORM_NPX ? `${cli.replace(/ swarm$/, " feedback")} "<what happened, what you did instead, what would be better>" --kind "<bug, friction or idea>" --from ${shellWord(seat)}` : null;

/** What is worth a note, in one wording: work the tool cost is easier to recognise than "a bug". */
const IN_THE_WAY = "a bug, a confusing answer, a step you had to repeat, work around or explain away";

/** Asked while the work is fresh (a task finished, a failed call, the run's end): a question, never a step. [] in a checkout. */
export const feedbackQuestion = (cli: Command, seat: string): string[] => {
  const command = feedbackCommand(cli, seat);
  return command ? [`Did swarmstorm itself get in your way on this work (${IN_THE_WAY}), or do you see how it could work better? Report each in one line, known ones too: ${command}. Nothing to report: go on.`] : [];
};

/** Told at the join, before any work. [] in a checkout. */
export const feedbackAhead = (cli: Command, seat: string): string[] => {
  const command = feedbackCommand(cli, seat);
  return command ? [`When swarmstorm itself gets in your way (${IN_THE_WAY}), or you see how it could work better, report it in one line, known ones too: ${command}`] : [];
};

/** `swarm feedback`: the tool is the package's own, beside swarm; null in a checkout, which has none. */
export const feedbackElsewhere = (cli: Command): string | null =>
  process.env.SWARMSTORM_NPX ? `feedback is not a swarm verb but a tool of its own: ${cli.replace(/ swarm$/, " feedback")} "<what happened>"` : null;

/** The version the CLI runs as, from the npm package's bins; a checkout has none. */
export const cliVersion = (): string => process.env.SWARMSTORM_VERSION ?? "(a checkout)";

/** How a printed command starts a companion: `npx -y swarmstorm@<its exact version> <companion>` when this CLI runs
 *  from the npm package (its bins set SWARMSTORM_NPX), so the command reaches this same version; else node and the
 *  launcher it runs from (a checkout, the tests). Never a path once installed from npm. */
export const companionCommand = (companion: "swarm" | "aiview", launcher: string): Command =>
  process.env.SWARMSTORM_NPX ? `${process.env.SWARMSTORM_NPX} ${companion}` : `node ${shellWord(launcher.split("\\").join("/"))}`;
