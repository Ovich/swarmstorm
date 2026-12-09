// `swarmstorm <tool> --help` (or -h): each tool prints its usage and exits 0. Only when the tool is the program
// run, never when a feed or a test imports it.
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Prints `usage` and exits 0 when the module at `moduleUrl` was run with --help or -h. */
export function answerHelp(usage, moduleUrl) {
  const asked = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");
  const program = process.argv[1] && resolve(process.argv[1]).toLowerCase();
  if (!asked || program !== fileURLToPath(moduleUrl).toLowerCase()) return;
  process.stdout.write(`${usage.trim()}\n`);
  process.exit(0);
}
