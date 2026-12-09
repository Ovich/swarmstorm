#!/usr/bin/env node

// net-lines/net-lines.mjs
import { execFileSync } from "node:child_process";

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

// net-lines/net-lines.mjs
answerHelp(
  "usage: swarmstorm net-lines <base> [--scope <path>...]\nNet lines of the working tree against <base>, code and tests apart, and files touched outside --scope.\nExit 0: code net negative, scope respected. 1: either failed. 2: bad usage.",
  import.meta.url
);
var args = process.argv.slice(2);
var base = args[0];
if (!base || base.startsWith("--")) {
  console.error("usage: net-lines.mjs <base> [--scope <path>...]");
  process.exit(2);
}
var at = args.indexOf("--scope");
var scope = at === -1 ? [] : args.slice(at + 1).map((p) => p.replaceAll("\\", "/").replace(/\/$/, ""));
var numstat = execFileSync("git", ["diff", "--numstat", base], { encoding: "utf8" });
var isTest = (file) => /(^|\/)(tests?|__tests__|e2e|fixtures?)\//.test(file) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(file);
var isBuilt = (file) => /(^|\/)(dist(-[\w-]+)?|build)\//.test(file);
var count = { code: { added: 0, deleted: 0 }, tests: { added: 0, deleted: 0 } };
var outside = [];
for (const line of numstat.split(/\r?\n/).filter(Boolean)) {
  const [a, d, file] = line.split("	");
  const bucket = isBuilt(file) ? null : isTest(file) ? count.tests : count.code;
  if (bucket && a !== "-") bucket.added += Number(a);
  if (bucket && d !== "-") bucket.deleted += Number(d);
  const inScope = scope.length === 0 || scope.some((s) => file === s || file.startsWith(`${s}/`));
  if (!inScope) outside.push(file);
}
var net = count.code.added - count.code.deleted;
console.log(`code -${count.code.deleted} +${count.code.added} (net ${net >= 0 ? "+" : ""}${net}) \xB7 tests -${count.tests.deleted} +${count.tests.added}`);
if (count.code.added) console.log("every code + needs its reason in the report: what it replaces, why it could not be cut");
if (outside.length) console.log(`outside scope: ${outside.join(", ")}`);
process.exit(net < 0 && outside.length === 0 ? 0 : 1);
