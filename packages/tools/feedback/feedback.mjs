#!/usr/bin/env node
// Writes one note about swarmstorm itself (a bug, a thing that got in the way, an idea) at the end of one document of the
// data home, which the person reads in aiview. Nothing is sent anywhere: sharing a note is the person's choice.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DATA_ROOT } from "../../swarm-board/src/host/home.ts";
import { answerHelp } from "../help.mjs";

const KINDS = ["bug", "friction", "idea"];
const USAGE = `usage: swarmstorm feedback "<what happened, and what you did instead>" [--kind ${KINDS.join("|")}] [--from <role>]
       swarmstorm feedback --stdin [--kind …] [--from <role>]      a longer note, piped
Writes a note about swarmstorm itself in one document on this machine; nothing is sent. --kind is friction by default.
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

const file = join(DATA_ROOT, "docs", "swarmstorm", "swarmstorm-feedback.report.md");
const HEAD = `# Feedback on swarmstorm

Notes agents left about swarmstorm itself while working: bugs, things that got in their way, ideas. They stay on this machine. To share one, read it for private details first, then open an issue at https://github.com/Ovich/swarmstorm/issues.
`;
mkdirSync(dirname(file), { recursive: true });
if (!existsSync(file)) {
  // the document appears whole, by a link of a finished file: a note written at the same moment is never under its heading
  const fresh = `${file}.${process.pid}`;
  writeFileSync(fresh, HEAD);
  try {
    linkSync(fresh, file);
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
  } finally {
    rmSync(fresh);
  }
}
const oneLine = (s) => s.replace(/\s+/g, " ").trim();
const at = new Date().toISOString().slice(0, 16).replace("T", " ");
const from = given.from ? ` · ${oneLine(given.from)}` : "";
// a note's own headings would read as other notes: quoted, whatever it holds stays inside its entry; one append, so two agents never mix
const quoted = text.split(/\r?\n/).map((l) => `> ${l}`.trimEnd()).join("\n");
appendFileSync(file, `\n## ${at} UTC · ${given.kind}${from}\n\nswarmstorm ${version()} · ${process.platform} · node ${process.versions.node}\n\n${quoted}\n`);
console.log(`noted in ${file.split("\\").join("/")}: thank you. Nothing was sent; go on with your work.`);

// shown in aiview; the note is already kept, so a failure here is no failure of the call
const aiview = process.env.SWARM_AIVIEW ?? join(import.meta.dirname, "..", "..", "aiview", "aiview.mjs");
if (existsSync(aiview)) {
  const added = spawnSync(process.execPath, [aiview, "add", file, "--kind", "report", "--tag", "feedback"], { encoding: "utf8", windowsHide: true, timeout: 15_000 });
  if (added.status !== 0) console.error(`feedback: kept, but aiview did not list it: ${(added.stderr || added.error?.message || "").trim()}`);
}
