#!/usr/bin/env node
// Writes one note about swarmstorm itself (a bug, a thing that got in the way, an idea) as a line of the data home's
// feedback log, which the person reads on aiview's Feedback page. Nothing is sent anywhere: sharing a note is the person's choice.
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DATA_ROOT, feedbackLogFile } from "../../swarm-board/src/host/home.ts";
import { answerHelp } from "../help.mjs";

const KINDS = ["bug", "friction", "idea"];
const USAGE = `usage: swarmstorm feedback "<what happened, and what you did instead>" [--kind ${KINDS.join("|")}] [--from <role>]
       swarmstorm feedback --stdin [--kind …] [--from <role>]      a longer note, piped
Writes a note about swarmstorm itself in one log on this machine; nothing is sent. --kind is friction by default.
Leave out the project's names, code and secrets: the person may share the note.`;
answerHelp(USAGE, import.meta.url);

const refuse = (why) => {
  console.error(`feedback: ${why}\n${USAGE}`);
  process.exit(2);
};

const words = [];
const given = { kind: "friction", from: null };
let piped = false;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--stdin") piped = true;
  else if (arg === "--kind" || arg === "--from") {
    const value = args[++i];
    if (value === undefined || value.startsWith("--")) refuse(`${arg} needs a value`);
    given[arg.slice(2)] = value;
  } else if (arg.startsWith("--")) refuse(`unknown flag ${arg}`);
  else words.push(arg);
}
if (!KINDS.includes(given.kind)) refuse(`--kind is one of ${KINDS.join(", ")}`);
const text = (piped ? readFileSync(0, "utf8") : words.join(" ")).trim();
if (!text) refuse("nothing to write");

/** The package's own version, two folders above the built tool; a checkout has none there. */
const version = () => {
  try {
    return JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", ".claude-plugin", "plugin.json"), "utf8")).version;
  } catch {
    return "(a checkout)";
  }
};

const file = feedbackLogFile(DATA_ROOT);
mkdirSync(dirname(file), { recursive: true });
const note = { at: new Date().toISOString(), kind: given.kind, from: given.from?.trim() || null, version: version(), platform: process.platform, node: process.versions.node, text };
// one line, one append: two agents writing at once never mix
appendFileSync(file, `${JSON.stringify(note)}\n`);
console.log(`noted in ${file.split("\\").join("/")}: thank you. Nothing was sent; go on with your work.`);
