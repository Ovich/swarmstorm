#!/usr/bin/env node
// The release gate of the CLI's promise (council condition 3, AGENTS: the CLI stays additive within a major): every
// `$T <tool> [<verb>] --flag` a skill writes, read from skills/**/*.md, is one the built CLI (packages/cli) knows.
// Each distinct call is asked of the CLI with SWARMSTORM_SURFACE_PROBE set: it checks the tool, the verb and the flags
// as it would for a real call, then stops before running anything.
//
//   node scripts/cli-surface-check.mjs    # after building packages/cli; exit 1, one line per call it refuses, file:line
//
// Not checked yet: the `--json` fields a skill parses; the skills name them in prose, with no form a script reads.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const BIN = join(repoRoot, "packages", "cli", "bin", "swarmstorm.mjs");
const COMPANIONS = new Set(["aiview", "swarm"]);
if (!existsSync(join(repoRoot, "packages", "cli", "dist", "tools.json"))) {
  console.error("cli-surface-check: packages/cli is not built; run: npm run build -w packages/cli");
  process.exit(2);
}

/** A call as a skill writes it: the tool, its verb (a companion's), its flags; quoted text and placeholders dropped. */
function callOf(written) {
  const words = written.replace(/"[^"]*"|'[^']*'/g, " ").split(/\s+/).filter(Boolean);
  const [tool, ...rest] = words;
  const verbs = [];
  if (COMPANIONS.has(tool)) for (const word of rest) {
    if (!/^[a-z][a-z-]*$/.test(word)) break;
    verbs.push(word);
  }
  const flags = rest.flatMap((word) => word.match(/^\[?(--[a-z][a-z0-9-]*)/)?.[1] ?? []);
  return { tool, verbs: verbs.slice(0, 1), flags: [...new Set(flags)] };
}

const calls = new Map(); // the probe's argv, joined -> the first file:line writing it
for (const file of readdirSync(join(repoRoot, "skills"), { recursive: true })) {
  if (!file.endsWith(".md")) continue;
  const path = join("skills", file).split("\\").join("/");
  readFileSync(join(repoRoot, path), "utf8").split("\n").forEach((line, i) => {
    for (const [, written] of line.matchAll(/\$T ([a-z][^`|;&#\n]*)/g)) {
      const { tool, verbs, flags } = callOf(written);
      const argv = [tool, ...verbs, ...flags].join(" ");
      if (!calls.has(argv)) calls.set(argv, `${path}:${i + 1}`);
    }
  });
}

const refused = [];
for (const [argv, at] of calls) {
  const r = spawnSync(process.execPath, [BIN, ...argv.split(" ")], {
    encoding: "utf8",
    env: { ...process.env, SWARMSTORM_SURFACE_PROBE: "1" },
  });
  if (r.status !== 0) refused.push(`${at}: \`$T ${argv}\`: ${(r.stderr || r.stdout).trim().split("\n")[0]}`);
}
for (const line of refused) console.error(line);
console.log(`cli-surface-check: ${calls.size} distinct call(s) the skills write, ${refused.length} the CLI does not know`);
process.exit(refused.length ? 1 : 0);
