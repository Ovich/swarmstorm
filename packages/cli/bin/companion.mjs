// Runs a companion's own launcher from this package's dist/, in this process, with the arguments given:
// the launcher reads its folder from process.argv[1], as when run as `node <companion>.mjs`.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { installedCommand } from "../dist/tools/install/install.mjs";
import { PACKAGE_VERSION } from "./version.mjs";

const LAUNCHERS = { swarm: path.join("swarm-board", "swarm.mjs"), aiview: path.join("aiview", "aiview.mjs") };

export const COMPANIONS = Object.keys(LAUNCHERS);

export async function runCompanion(companion, args) {
  const launcher = path.join(import.meta.dirname, "..", "dist", LAUNCHERS[companion]);
  // every command the companion prints, and every process it starts, names this exact version (council condition 2)
  process.env.SWARMSTORM_VERSION = PACKAGE_VERSION;
  // once installed (`swarmstorm install`), the launcher in the data home instead, which finds that home by itself
  const installed = installedCommand(path.join(import.meta.dirname, ".."), PACKAGE_VERSION);
  process.env.SWARMSTORM_NPX = installed ?? `npx -y swarmstorm@${PACKAGE_VERSION}`;
  if (installed) process.env.SWARMSTORM_PRINT_HOME = "0";
  process.argv = [process.argv[0], launcher, ...args];
  await import(pathToFileURL(launcher).href);
}
