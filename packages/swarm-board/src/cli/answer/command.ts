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

/** What a member is told at its join, its end and the run's close of the package's `feedback` tool, a note about
 *  swarmstorm itself: an offer, never a step. Run as `cli` runs, its data home included; [] in a checkout, which has no such tool built. */
export const feedbackOffer = (cli: Command, seat: string): string[] => {
  if (!process.env.SWARMSTORM_NPX) return [];
  const command = `${cli.replace(/ swarm$/, " feedback")} "<what happened, and what you did instead>" --kind <bug|friction|idea> --from ${shellWord(seat)}`;
  return [`optional: if swarmstorm itself gets in your way (a bug, a confusing answer, something you had to work around), leave a note, kept on this machine: ${command}`];
};

/** The version the CLI runs as, from the npm package's bins; a checkout has none. */
export const cliVersion = (): string => process.env.SWARMSTORM_VERSION ?? "(a checkout)";

/** How a printed command starts a companion: `npx -y swarmstorm@<its exact version> <companion>` when this CLI runs
 *  from the npm package (its bins set SWARMSTORM_NPX), so the command reaches this same version; else node and the
 *  launcher it runs from (a checkout, the tests). Never a path once installed from npm. */
export const companionCommand = (companion: "swarm" | "aiview", launcher: string): Command =>
  process.env.SWARMSTORM_NPX ? `${process.env.SWARMSTORM_NPX} ${companion}` : `node ${shellWord(launcher.split("\\").join("/"))}`;
