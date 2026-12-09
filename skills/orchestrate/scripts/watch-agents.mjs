#!/usr/bin/env node

// watch-agents/watch-agents.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join as join2 } from "node:path";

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

// watch-agents/watch-agents.mjs
answerHelp(
  "usage: swarmstorm watch-agents <dir-or-file...> [--idle 300] [--forbidden '<regex>'] [--json] [--label <id>=<name> ...]\nOne status line per running subagent: <id> calls=<n> idle=<s>[ BREACH xN] | <last tool>:<hint> | <what it last said>",
  import.meta.url
);
var args = process.argv.slice(2);
var flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
var idleLimit = Number(flag("idle", 300));
var forbiddenSource = flag("forbidden", "");
var forbidden = forbiddenSource ? new RegExp(forbiddenSource, "i") : null;
var asJson = args.includes("--json");
var labels = new Map(
  args.map((a, i) => args[i - 1] === "--label" ? a : null).filter(Boolean).map((pair) => {
    const at = pair.indexOf("=");
    return [pair.slice(0, at), pair.slice(at + 1)];
  })
);
var STALL_SECONDS = 120;
var inputs = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
var transcripts = inputs.flatMap((input) => {
  let stat;
  try {
    stat = statSync(input);
  } catch {
    return [];
  }
  if (!stat.isDirectory()) return [input];
  return readdirSync(input).filter((name) => name.startsWith("agent-") && name.endsWith(".jsonl")).map((name) => join2(input, name));
});
var hint = (input) => {
  for (const key of ["file_path", "path", "command", "description"]) {
    const value = input[key];
    if (typeof value === "string") {
      const tail = value.split("&&").at(-1).trim();
      return basename(tail).replace(/\s+/g, " ").slice(0, 44);
    }
  }
  return "";
};
var executedPart = (command) => command.replace(/<<\s*'?(\w+)'?[\s\S]*?^\1\s*$/gm, " ");
for (const path of transcripts) {
  let age;
  try {
    age = Math.round((Date.now() - statSync(path).mtimeMs) / 1e3);
  } catch {
    continue;
  }
  if (age > idleLimit) continue;
  let calls = 0;
  let breaches = 0;
  let last = "";
  let said = "";
  for (const line2 of readFileSync(path, "utf8").split("\n")) {
    if (!line2.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line2);
    } catch {
      continue;
    }
    const message = entry.message;
    if (!message || message.role !== "assistant") continue;
    for (const block of message.content ?? []) {
      if (block?.type === "tool_use") {
        calls += 1;
        const input = block.input ?? {};
        last = `${block.name ?? "?"}:${hint(input)}`;
        if (forbidden && typeof input.command === "string" && input.command) {
          if (forbidden.test(executedPart(input.command))) breaches += 1;
        }
      } else if (block?.type === "text" && block.text?.trim()) {
        said = block.text.trim().replace(/\s+/g, " ");
      }
    }
  }
  const id = basename(path).replace(/^agent-/, "").replace(/\.jsonl$/, "").slice(0, 8);
  const name = labels.get(id) ?? id;
  const signal = breaches ? "BREACH" : age > STALL_SECONDS ? "STALLED" : "WORKING";
  if (asJson) {
    console.log(JSON.stringify({ id, name, calls, idle: age, breaches, signal, last, said: said.slice(0, 160) }));
    continue;
  }
  const breach = breaches ? ` BREACH x${breaches}` : "";
  const line = `${name} calls=${calls} idle=${age}s${breach} | ${last} | ${said.slice(0, 110)}`;
  console.log([...line].map((c) => c.codePointAt(0) < 128 ? c : ".").join(""));
}
