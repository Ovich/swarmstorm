#!/usr/bin/env node
// swarm launcher — the ONLY public entry point; its path never changes.
// Runs the built CLI bundle (dist-cli/cli.mjs); prints the build command if missing.
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// respect a pre-set SWARM_ROOT (tests); default to the tool's home
process.env.SWARM_ROOT ??= here;

const bundle = path.join(here, "dist-cli", "cli.mjs");
if (!existsSync(bundle)) {
  // the source is the npm workspace package swarm-board at the repository root
  const source = path.resolve(here, "..", "..", "..", "packages", "swarm-board");
  console.error(`swarm: not built. Run: npm install && npm run build  (in ${source})`);
  process.exit(1);
}
await import(pathToFileURL(bundle).href);
