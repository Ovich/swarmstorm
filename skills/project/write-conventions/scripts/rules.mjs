#!/usr/bin/env node

// rules/rules.mjs
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve as resolve2, dirname } from "node:path";

// help.mjs
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
function isProgram(moduleUrl) {
  const program = process.argv[1] && resolve(process.argv[1]).toLowerCase();
  return program === fileURLToPath(moduleUrl).toLowerCase();
}
function answerHelp(usage, moduleUrl) {
  const asked = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");
  if (!asked || !isProgram(moduleUrl)) return;
  process.stdout.write(`${usage.trim()}
`);
  process.exit(0);
}

// rules/rules.mjs
answerHelp(
  "usage: swarmstorm rules [<AGENTS.md|CLAUDE.md>] [--json]\nA conventions file's rules with the next free number, and every AGENTS EXCEPTION marker with the rule it cites.\nExit 1 when a marker cites a rule that does not exist.",
  import.meta.url
);
var argv = process.argv.slice(2);
var json = argv.includes("--json");
var file = argv.find((a) => !a.startsWith("--"));
if (!file) file = ["AGENTS.md", "CLAUDE.md"].find((f) => existsSync(f));
if (!file || !existsSync(file)) {
  console.error("rules: no AGENTS.md or CLAUDE.md here; pass the path");
  process.exit(2);
}
file = resolve2(file);
var root = dirname(file);
var rules = [];
var section = "";
for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
  const h = line.match(/^##\s+(.*)$/);
  if (h) {
    section = h[1].trim();
    continue;
  }
  const m = line.match(/^(\d+)\.\s+\*\*(.+?)\*\*/);
  if (m) {
    const lv = m[2].match(/\b(MUST NOT|MUST|SHOULD NOT|SHOULD)\b/);
    rules.push({ number: Number(m[1]), section, level: lv ? lv[1] : "", text: m[2].trim().replace(/\.$/, "") });
  }
}
var unmodalled = rules.filter((r) => !r.level).map((r) => r.number);
var numbers = rules.map((r) => r.number);
var next = numbers.length ? Math.max(...numbers) + 1 : 1;
var duplicates = numbers.filter((n, i) => numbers.indexOf(n) !== i);
var grep = "";
try {
  grep = execFileSync("git", ["grep", "-n", "-I", "-E", "AGENTS EXCEPTION \\(rule [0-9]+\\)", "--", "."], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
} catch (e) {
  grep = e.stdout ?? "";
}
var markers = [];
for (const l of grep.split("\n").filter(Boolean)) {
  const m = l.match(/^(.+?):(\d+):(.*)$/);
  if (!m) continue;
  if (/`[^`]*AGENTS EXCEPTION \(rule \d+\)[^`]*`/.test(m[3])) continue;
  const cited = Number((m[3].match(/AGENTS EXCEPTION \(rule (\d+)\)/) ?? [])[1]);
  const reason = (m[3].split(/AGENTS EXCEPTION \(rule \d+\):?\s*/)[1] ?? "").trim();
  markers.push({ file: m[1], line: Number(m[2]), rule: cited, exists: numbers.includes(cited), reason });
}
var dangling = markers.filter((m) => !m.exists);
var out = { file, rules, next, duplicates, unmodalled, markers, dangling: dangling.length };
if (json) console.log(JSON.stringify(out, null, 2));
else {
  console.log(`${file}: ${rules.length} rules, next free number ${next}${duplicates.length ? `, DUPLICATE numbers ${[...new Set(duplicates)].join(", ")}` : ""}${unmodalled.length ? `, no MUST/SHOULD in ${unmodalled.join(", ")}` : ""}`);
  for (const r of rules) console.log(`  ${String(r.number).padStart(3)}  ${(r.level || "\u2014").padEnd(10)} ${r.section ? `[${r.section}] ` : ""}${r.text.slice(0, 90)}`);
  console.log(`${markers.length} exception marker${markers.length === 1 ? "" : "s"}${dangling.length ? `, ${dangling.length} citing a rule that does not exist` : ""}`);
  for (const m of markers) console.log(`  ${m.exists ? "ok  " : "BAD "} rule ${m.rule}  ${m.file}:${m.line}  ${m.reason.slice(0, 80)}`);
}
process.exit(dangling.length || duplicates.length ? 1 : 0);
