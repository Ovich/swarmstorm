#!/usr/bin/env node
// The npm package `swarmstorm` (packages/cli) ships at the plugin's version: this writes
// .claude-plugin/plugin.json's version into packages/cli/package.json, its entry in the root lock, and every
// pinned `swarmstorm@<version>` in the skills' text (the `npx -y swarmstorm@<version>` the skills run).
// Run after a version bump (RELEASING.md); packages/cli's version test fails until it is.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(join(repoRoot, file), "utf8"));
const writeJson = (file, value) => writeFileSync(join(repoRoot, file), `${JSON.stringify(value, null, 2)}\n`);

const { version } = readJson(".claude-plugin/plugin.json");
const cliPackage = readJson("packages/cli/package.json");
cliPackage.version = version;
writeJson("packages/cli/package.json", cliPackage);
const lock = readJson("package-lock.json");
if (lock.packages?.["packages/cli"]) {
  lock.packages["packages/cli"].version = version;
  writeJson("package-lock.json", lock);
}
const PINNED = /\bswarmstorm@\d+\.\d+\.\d+(?:-[\w.]+)?/g;
const pinnedFiles = readdirSync(join(repoRoot, "skills"), { recursive: true })
  .filter((file) => file.endsWith(".md"))
  .map((file) => join("skills", file));
let repinned = 0;
for (const file of pinnedFiles) {
  const text = readFileSync(join(repoRoot, file), "utf8");
  const pinned = text.replace(PINNED, `swarmstorm@${version}`);
  if (pinned !== text) {
    writeFileSync(join(repoRoot, file), pinned);
    repinned++;
  }
}
console.log(`packages/cli: version ${version}; swarmstorm@${version} pinned in ${repinned} changed skill file(s)`);
