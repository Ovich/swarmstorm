#!/usr/bin/env node
// Writes one note about swarmstorm itself (a bug, a thing that got in the way, an idea) as a line of the data home's
// feedback log, which the person reads on aiview's Feedback page; lists the open notes, prepares one as a GitHub issue,
// closes one. Nothing is sent anywhere: the person opens the issue's link and submits it themselves.
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DATA_ROOT, feedbackLogFile } from "../../swarm-board/src/host/home.ts";
import { packageCommand, readFeedback } from "../../aiview/src/feedback/notes.ts";
import { answerHelp } from "../help.mjs";

const ISSUES = "https://github.com/Ovich/swarmstorm/issues";
const KINDS = ["bug", "friction", "idea"];
const USAGE = `usage: swarmstorm feedback "<what happened, and what you did instead>" [--kind ${KINDS.join("|")}] [--from <role>]
       swarmstorm feedback --stdin [--kind …] [--from <role>]      a longer note, piped
       swarmstorm feedback list                                    the open notes, numbered
       swarmstorm feedback report <number> ["<text>" | --stdin]    a link opening the note as a GitHub issue, or that text in its place
       swarmstorm feedback close <number> "<why>"
Writes a note about swarmstorm itself in one log on this machine; nothing is sent. --kind is friction by default.
Leave out the project's names, code and secrets: the person may share the note.`;
answerHelp(USAGE, import.meta.url);

const refuse = (why) => {
  console.error(`feedback: ${why}\n${USAGE}`);
  process.exit(2);
};

/** The package's own version, two folders above the built tool; a checkout has none there. */
const version = () => {
  try {
    return JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", ".claude-plugin", "plugin.json"), "utf8")).version;
  } catch {
    return "(a checkout)";
  }
};

const cli = packageCommand(version());
const file = feedbackLogFile(DATA_ROOT);
// one line, one append: two agents writing at once never mix
const append = (line) => {
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, `${JSON.stringify(line)}\n`);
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

// a note may open on one of these words: it is a verb alone, or before a number
const [verb, number] = words;
const isVerb = (verb === "list" && words.length === 1) || (["report", "close"].includes(verb) && (words.length === 1 || /^#?\d+$/.test(number)));
if (isVerb) {
  ({ list, report, close })[verb]();
  process.exit(0);
}

const text = (piped ? readFileSync(0, "utf8") : words.join(" ")).trim();
if (!text) refuse("nothing to write");

append({ at: new Date().toISOString(), kind: given.kind, from: given.from?.trim() || null, version: version(), platform: process.platform, node: process.versions.node, text });
console.log(`noted in ${file.split("\\").join("/")}: thank you. Nothing was sent; go on with your work.`);

function list() {
  const open = readFeedback(DATA_ROOT).notes.filter((n) => !n.closed);
  if (!open.length) return console.log("no open note");
  for (const n of open) console.log(`#${n.n} ${n.kind}, ${n.from ? `${n.from}, ` : ""}${n.version}, ${n.at.slice(0, 10)}: ${n.text}`);
}

/** The note the command names, still open. */
function openNote() {
  if (number === undefined) refuse(`${verb} needs a note's number`);
  const n = Number(number.replace("#", ""));
  const note = readFeedback(DATA_ROOT).notes.find((x) => x.n === n);
  if (!note) refuse(`no note ${n}`);
  if (note.closed) refuse(`note ${n} is closed already: ${note.closed.why}`);
  return note;
}

function close() {
  const { n } = openNote();
  const why = words.slice(2).join(" ").trim();
  if (!why) refuse("close needs why, in a few words");
  append({ closes: n, at: new Date().toISOString(), why });
  console.log(`note ${n} closed: ${why}`);
}

function report() {
  const note = openNote();
  const said = (piped ? readFileSync(0, "utf8") : words.slice(2).join(" ")).trim() || note.text;
  const firstLine = said.split("\n")[0];
  const title = firstLine.length > 80 ? `${firstLine.slice(0, 77).trimEnd()}...` : firstLine;
  const body = `${said}\n\nswarmstorm ${note.version}, ${note.platform}, node ${note.node}, noted ${note.at.slice(0, 10)}`;
  const link = `${ISSUES}/new?${new URLSearchParams({ title: `${note.kind}: ${title}`, body })}`;
  // GitHub refuses a longer address
  if (link.length > 7000) refuse(`note ${note.n} is too long for a link: give a shorter text, ${cli} feedback report ${note.n} "<text>"`);
  console.log(`${body}

Nothing was sent. In this order:
1. Look for the same thing among the issues: ${ISSUES}?q=is%3Aissue
2. The issue is public. A project's name, code, a path or a person's name above: write it without them, ${cli} feedback report ${note.n} "<text>"
3. Show the person the text and this link; they submit it themselves, or not:
${link}
4. Then close the note: ${cli} feedback close ${note.n} "reported", or "not reported"`);
}
