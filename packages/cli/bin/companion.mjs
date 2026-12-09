// Runs a companion's own launcher from this package's dist/, in this process, with the arguments given:
// the launcher reads its folder from process.argv[1], as when run as `node <companion>.mjs`.
import path from "node:path";
import { pathToFileURL } from "node:url";

const LAUNCHERS = { swarm: path.join("swarm-board", "swarm.mjs"), aiview: path.join("aiview", "aiview.mjs") };

export const COMPANIONS = Object.keys(LAUNCHERS);

export async function runCompanion(companion, args) {
  const launcher = path.join(import.meta.dirname, "..", "dist", LAUNCHERS[companion]);
  process.argv = [process.argv[0], launcher, ...args];
  await import(pathToFileURL(launcher).href);
}
