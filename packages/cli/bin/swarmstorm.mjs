#!/usr/bin/env node
// `swarmstorm <tool> [args]`: runs one of the skills' tools, built into dist/tools/; --help lists them.
// `swarmstorm swarm …` and `swarmstorm aiview …` run the two companions, so one `npx -y swarmstorm@<version>` reaches all.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { COMPANIONS, runCompanion } from "./companion.mjs";
import { PACKAGE_VERSION, answerVersion } from "./version.mjs";

const [toolName, ...toolArgs] = process.argv.slice(2);
answerVersion(process.argv.slice(2));

const toolsHome = path.join(import.meta.dirname, "..", "dist", "tools");
const tools = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "..", "dist", "tools.json"), "utf8"));

function toolsHelp() {
  const width = Math.max(0, ...Object.keys(tools).map((n) => n.length));
  const lines = Object.entries(tools).map(([name, t]) => `  ${name.padEnd(width)}  ${t.summary}`);
  return [`swarmstorm ${PACKAGE_VERSION}`, "usage: swarmstorm <tool> [args] | swarmstorm swarm <verb> … | swarmstorm aiview <verb> …", "tools:", ...(lines.length ? lines : ["  (none)"])].join("\n");
}

if (!toolName || toolName === "--help" || toolName === "-h" || toolName === "help") {
  console.log(toolsHelp());
  process.exit(toolName ? 0 : 1);
}
if (COMPANIONS.includes(toolName)) {
  await runCompanion(toolName, toolArgs);
} else {
  runTool(toolName);
}

function runTool(name) {
  const tool = tools[name];
  if (!tool) {
    console.error(`swarmstorm: no tool '${name}'\n${toolsHelp()}`);
    process.exit(1);
  }
  const run = spawnSync(process.execPath, [path.join(toolsHome, tool.entry), ...toolArgs], { stdio: "inherit" });
  process.exit(run.status ?? 1);
}
