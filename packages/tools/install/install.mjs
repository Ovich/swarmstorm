#!/usr/bin/env node
// Installs swarmstorm in the data home, on the person's word: from then on every command it prints runs `node` on one
// launcher whose path never changes, instead of `npx` (1 s more a call, 80 MB more around each link and listener).
// <data home>/cli/swarmstorm.mjs runs the version `current` names, in <data home>/cli/<version>/; a newer release of the
// same major, run through npx, replaces the current one. Versions stay on disk: a link may still run from an older one.
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { DATA_ROOT } from "../../swarm-board/src/host/home.ts";
import { answerHelp, isProgram } from "../help.mjs";

const CLI_HOME = join(DATA_ROOT, "cli");
const LAUNCHER = join(CLI_HOME, "swarmstorm.mjs");
const CURRENT = join(CLI_HOME, "current");

// the data home is the launcher's own folder's parent, so the command needs no variable before it
const LAUNCHER_TEXT = `// swarmstorm's launcher, written by \`swarmstorm install\`: runs the version \`current\` names, on this data home.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
const here = import.meta.dirname;
process.env.SWARMSTORM_HOME = dirname(here);
await import(pathToFileURL(join(here, readFileSync(join(here, "current"), "utf8").trim(), "bin", "swarmstorm.mjs")).href);
`;

const parts = (version) => version.split(".").map(Number);
const newer = (a, b) => {
  const [x, y] = [parts(a), parts(b)];
  const at = x.findIndex((n, i) => n !== y[i]);
  return at >= 0 && x[at] > y[at];
};
const currentVersion = () => {
  try {
    return readFileSync(CURRENT, "utf8").trim();
  } catch {
    return null;
  }
};

/** Written beside, then renamed over: a command that starts meanwhile reads the old one or the new one, whole. */
function writeWhole(file, text) {
  const beside = `${file}.${process.pid}`;
  writeFileSync(beside, text);
  renameSync(beside, file);
}

function installVersion(packageRoot, version) {
  const home = join(CLI_HOME, version);
  if (!existsSync(home)) {
    const beside = join(CLI_HOME, `.${version}.${process.pid}`);
    mkdirSync(beside, { recursive: true });
    for (const part of ["bin", "dist", "package.json"]) cpSync(join(packageRoot, part), join(beside, part), { recursive: true });
    try {
      renameSync(beside, home);
    } catch (e) {
      rmSync(beside, { recursive: true, force: true });
      if (!existsSync(home)) throw e; // else another session put the same version there first
    }
  }
  writeWhole(LAUNCHER, LAUNCHER_TEXT);
  writeWhole(CURRENT, `${version}\n`);
}

const command = () => {
  const file = LAUNCHER.split("\\").join("/");
  return `node ${/^[\w@%+=:,./-]+$/.test(file) ? file : `"${file}"`}`;
};

/** How printed commands start swarmstorm here once installed; null while it is not. Run from a newer package of the same
 *  major, it installs that one first. */
export function installedCommand(packageRoot, version) {
  const current = existsSync(LAUNCHER) ? currentVersion() : null;
  if (!current) return null;
  if (newer(version, current) && parts(version)[0] === parts(current)[0]) {
    try {
      installVersion(packageRoot, version);
    } catch {} // the installed one still runs
  }
  return command();
}

function main() {
  answerHelp(
    `usage: swarmstorm install            on the person's word: keep swarmstorm in the data home, and print commands that run it with node
       swarmstorm install --remove   print npx commands again`,
    import.meta.url,
  );
  const args = process.argv.slice(2);
  if (args.some((a) => a !== "--remove")) {
    console.error(`install: takes --remove or nothing, got ${args.join(" ")}`);
    process.exit(2);
  }
  if (args.length) {
    rmSync(LAUNCHER, { force: true });
    console.log("removed: commands are printed with npx again; one already running goes on");
    return;
  }
  // dist/tools/install/install.mjs of the npm package
  const packageRoot = resolve(import.meta.dirname, "..", "..", "..");
  if (!existsSync(join(packageRoot, "dist", "tools.json"))) {
    console.error("install: runs from the npm package only: npx -y swarmstorm@2 install");
    process.exit(1);
  }
  const { version } = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"));
  const before = existsSync(LAUNCHER) ? currentVersion() : null;
  if (!packageRoot.startsWith(CLI_HOME + sep) && !(before && newer(before, version))) installVersion(packageRoot, version);
  const rules = ["Bash", "PowerShell"].map((tool) => `${tool}(${command()} *)`);
  console.log(`installed: swarmstorm ${currentVersion()} in ${CLI_HOME}; every command it prints now starts with: ${command()}
the person adds these two rules to their own settings.json, else agents may be refused the commands (never write them yourself):
${JSON.stringify({ permissions: { allow: rules } })}`);
}

if (isProgram(import.meta.url)) main();
