// `swarmstorm <tool> --help` (or -h): each tool prints its usage and exits 0. Only when the tool is the program
// run, never when a feed or a test imports it.
import { copyFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function isProgram(moduleUrl) {
  const program = process.argv[1] && resolve(process.argv[1]).toLowerCase();
  return program === fileURLToPath(moduleUrl).toLowerCase();
}

/** `swarmstorm <tool> --copy-to <dir>`, for a tool a project keeps its own copy of: writes this self-contained
 *  file there as `fileName`, prints its path and exits 0. Only when the tool is the program run. */
export function answerCopyTo(fileName, moduleUrl) {
  const at = process.argv.indexOf("--copy-to");
  if (at < 0 || !isProgram(moduleUrl)) return;
  const dir = process.argv[at + 1];
  if (!dir) {
    console.error("usage: --copy-to <dir>");
    process.exit(2);
  }
  mkdirSync(dir, { recursive: true });
  const copy = resolve(join(dir, fileName));
  copyFileSync(fileURLToPath(moduleUrl), copy);
  console.log(copy);
  process.exit(0);
}

/** Prints `usage` and exits 0 when the module at `moduleUrl` was run with --help or -h. */
export function answerHelp(usage, moduleUrl) {
  const asked = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");
  if (!asked || !isProgram(moduleUrl)) return;
  process.stdout.write(`${usage.trim()}\n`);
  process.exit(0);
}
