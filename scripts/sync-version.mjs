#!/usr/bin/env node
// The npm package `swarmstorm` (packages/cli) ships at the plugin's version: this writes
// .claude-plugin/plugin.json's version into packages/cli/package.json, its entry in the root lock, and every
// pinned `swarmstorm@<version>` in the skills' text (the `npx -y swarmstorm@<version>` the skills run).
// Run after a version bump (RELEASING.md).
//
//   node scripts/sync-version.mjs           # write the version everywhere
//   node scripts/sync-version.mjs --check   # write nothing; exit 1 naming each file that drifted (release.yml)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const checkOnly = process.argv.includes("--check");
const readText = (file) => readFileSync(join(repoRoot, file), "utf8");
const readJson = (file) => JSON.parse(readText(file));
const asJson = (value) => `${JSON.stringify(value, null, 2)}\n`;

const { version } = readJson(".claude-plugin/plugin.json");

/** Each file whose text differs once the version is synced, with that synced text. */
function syncedFiles() {
  const synced = [];
  const cliPackage = readJson("packages/cli/package.json");
  synced.push(["packages/cli/package.json", asJson({ ...cliPackage, version })]);
  const lock = readJson("package-lock.json");
  if (lock.packages?.["packages/cli"]) {
    lock.packages["packages/cli"].version = version;
    synced.push(["package-lock.json", asJson(lock)]);
  }
  const PINNED = /\bswarmstorm@\d+\.\d+\.\d+(?:-[\w.]+)?/g;
  for (const file of readdirSync(join(repoRoot, "skills"), { recursive: true })) {
    if (!file.endsWith(".md")) continue;
    const path = join("skills", file);
    synced.push([path, readText(path).replace(PINNED, `swarmstorm@${version}`)]);
  }
  return synced.filter(([file, text]) => text !== readText(file));
}

const drifted = syncedFiles();
if (checkOnly) {
  for (const [file] of drifted) console.error(`${file}: not at ${version}, .claude-plugin/plugin.json's version; run node scripts/sync-version.mjs`);
  process.exit(drifted.length ? 1 : 0);
}
for (const [file, text] of drifted) writeFileSync(join(repoRoot, file), text);
console.log(`version ${version}: ${drifted.length} file(s) rewritten`);
