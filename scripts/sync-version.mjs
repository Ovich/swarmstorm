#!/usr/bin/env node
// The npm package `swarmstorm` (packages/cli) ships at the plugin's version, and the skills run it pinned to the
// plugin's major only (council conditions 6, 7): `T="npx -y swarmstorm@<major>"`, then `$T <tool> …`.
//
//   node scripts/sync-version.mjs           # write .claude-plugin/plugin.json's version into packages/cli (and its
//                                           # lock entry); a new major goes into the skills' pins only once
//                                           # `npm view swarmstorm@<major>` answers
//   node scripts/sync-version.mjs --check   # write nothing; exit 1, one line per finding (release.yml, release-check):
//                                           # packages/cli not at the plugin's version; an exact `swarmstorm@x.y.z`
//                                           # in skills/ or agents/; a bare `swarmstorm <tool>` call; a pin whose
//                                           # major is not the plugin's
//   --root <dir>                            # the repository to read (tests); default this script's
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootAt = process.argv.indexOf("--root");
const repoRoot = rootAt > 0 ? resolve(process.argv[rootAt + 1]) : fileURLToPath(new URL("..", import.meta.url));
const checkOnly = process.argv.includes("--check");
const readText = (file) => readFileSync(join(repoRoot, file), "utf8");
const readJson = (file) => JSON.parse(readText(file));
const asJson = (value) => `${JSON.stringify(value, null, 2)}\n`;

const { version } = readJson(".claude-plugin/plugin.json");
const major = version.split(".")[0];

/** The words that follow `swarmstorm` in a call: the two companions and every tool packages/tools lists. */
function toolNames() {
  const names = ["aiview", "swarm"];
  const index = join(repoRoot, "packages", "tools", "index.mjs");
  if (existsSync(index)) names.push(...readFileSync(index, "utf8").matchAll(/^\s+"?([a-z][a-z-]*)"?: \{$/gm).map((m) => m[1]));
  return names;
}

/** Every text file under skills/ and agents/, as [repository-relative path, text]. */
function skillTexts() {
  return ["skills", "agents"].flatMap((top) =>
    existsSync(join(repoRoot, top))
      ? readdirSync(join(repoRoot, top), { recursive: true })
          .filter((file) => /\.(md|json|sh|txt)$/.test(file))
          .map((file) => [join(top, file).split("\\").join("/"), readText(join(top, file))])
      : [],
  );
}

const EXACT_PIN = /\bswarmstorm@\d+\.\d+\.\d+(?:-[\w.]+)?/g;
const MAJOR_PIN = /\bswarmstorm@(\d+)(?![\d.])/g;

/** What --check finds in the skills' text, one line each, `file:line: what, and the fix`. */
function skillFindings() {
  const bareCall = new RegExp(`(?<![@\\w-])swarmstorm (${toolNames().join("|")})\\b`);
  const findings = [];
  for (const [file, text] of skillTexts()) {
    text.split("\n").forEach((line, i) => {
      const at = `${file}:${i + 1}`;
      for (const [pin] of line.matchAll(EXACT_PIN)) findings.push(`${at}: ${pin} is an exact pin; skills pin the major only: swarmstorm@${major}`);
      for (const [pin, pinned] of line.matchAll(MAJOR_PIN))
        if (pinned !== major) findings.push(`${at}: ${pin} is not the plugin's major ${major}; run node scripts/sync-version.mjs once swarmstorm@${major} is on npm`);
      const bare = bareCall.exec(line);
      if (bare) findings.push(`${at}: '${bare[0]}' is a bare call; write it \`$T ${bare[1]} …\` under the skill's T="npx -y swarmstorm@${major}" line`);
    });
  }
  return findings;
}

/** packages/cli's files whose text differs once at the plugin's version, with that text. */
function cliVersionFiles() {
  const synced = [];
  const cliPackage = readJson("packages/cli/package.json");
  synced.push(["packages/cli/package.json", asJson({ ...cliPackage, version })]);
  if (existsSync(join(repoRoot, "package-lock.json"))) {
    const lock = readJson("package-lock.json");
    if (lock.packages?.["packages/cli"]) {
      lock.packages["packages/cli"].version = version;
      synced.push(["package-lock.json", asJson(lock)]);
    }
  }
  return synced.filter(([file, text]) => text !== readText(file));
}

/** A major goes into the skills only once npm serves it: a skill pinned to an unpublished major runs nothing. */
function majorOnNpm() {
  try {
    return execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", ["view", `swarmstorm@${major}`, "version"], { encoding: "utf8", shell: process.platform === "win32" }).trim() !== "";
  } catch {
    return false;
  }
}

const drifted = cliVersionFiles();
if (checkOnly) {
  const findings = [
    ...drifted.map(([file]) => `${file}: not at ${version}, .claude-plugin/plugin.json's version; run node scripts/sync-version.mjs`),
    ...skillFindings(),
  ];
  for (const line of findings) console.error(line);
  process.exit(findings.length ? 1 : 0);
}

for (const [file, text] of drifted) writeFileSync(join(repoRoot, file), text);
const otherMajors = skillTexts().filter(([, text]) => [...text.matchAll(MAJOR_PIN)].some(([, pinned]) => pinned !== major));
if (otherMajors.length && majorOnNpm()) {
  for (const [file, text] of otherMajors) writeFileSync(join(repoRoot, file), text.replace(MAJOR_PIN, `swarmstorm@${major}`));
  console.log(`major ${major}: ${otherMajors.length} skill file(s) repinned`);
} else if (otherMajors.length) {
  console.log(`major ${major}: swarmstorm@${major} is not on npm yet; the skills keep their pin until it is`);
}
console.log(`version ${version}: ${drifted.length} packages/cli file(s) rewritten`);
