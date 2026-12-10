import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

/** Council condition 3: every `--flag` the CLI's source names, a superset of what it reads; a flag outside it is
 *  answered as one this version does not know (src/cli/args.ts). */
function knownFlags() {
  const flags = new Set();
  for (const file of fs.readdirSync("src", { recursive: true })) {
    if (!file.endsWith(".ts")) continue;
    for (const [flag] of fs.readFileSync(path.join("src", file), "utf8").matchAll(/--[a-z][a-z0-9-]*/g)) flags.add(flag);
  }
  return [...flags].sort();
}


// CLI + server bundle. No runtime TS loader: aiview.mjs execs this output.
await build({
  entryPoints: ["src/cli/index.ts"],
  outfile: "dist-cli/cli.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  define: { __AIVIEW_KNOWN_FLAGS__: JSON.stringify(knownFlags()) },
  sourcemap: false,
  logLevel: "info",
});

