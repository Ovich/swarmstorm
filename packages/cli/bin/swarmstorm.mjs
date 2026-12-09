#!/usr/bin/env node
// `swarmstorm <tool> [args]`: runs one of the skills' tools, built into dist/tools/; --help lists them.
// `swarmstorm swarm …` and `swarmstorm aiview …` run the two companions, so one `npx -y swarmstorm@<version>` reaches all.
import "./node-check.mjs";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { COMPANIONS, runCompanion } from "./companion.mjs";
import { PACKAGE_VERSION, answerVersion, unknownToNpm } from "./version.mjs";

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
    console.error(`${unknownToNpm(name)}\n${toolsHelp()}`);
    process.exit(1);
  }
  // the release gate (scripts/cli-surface-check.mjs): a flag no word of the tool's file names is one it does not know
  if (process.env.SWARMSTORM_SURFACE_PROBE) {
    const source = fs.readFileSync(path.join(toolsHome, tool.entry), "utf8");
    const unknownFlag = toolArgs.find((a) => /^--[a-z]/.test(a) && !source.includes(a.split("=")[0]));
    if (unknownFlag) {
      console.error(unknownToNpm(unknownFlag));
      process.exit(1);
    }
    process.exit(0);
  }
  const run = spawnSync(process.execPath, [path.join(toolsHome, tool.entry), ...toolArgs], { stdio: "inherit" });
  process.exit(run.status ?? 1);
}
