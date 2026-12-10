// Writes each tool, bundled, to its entry under dist/ (and the workbench assets beside it), which packages/cli
// copies into the npm package; nothing is written under skills/.
import { cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { build } from "esbuild";
import { TOOLS } from "./index.mjs";

for (const { source, entry } of Object.values(TOOLS)) {
  await build({
    entryPoints: [source],
    outfile: entry,
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node22",
    // the watched browser takes the project's own playwright, never a bundled one
    external: ["playwright", "@playwright/test"],
    logLevel: "warning",
  });
}

const workbenchAssets = join(dirname(TOOLS["workbench-page"].entry), "../assets");
rmSync(workbenchAssets, { recursive: true, force: true });
cpSync("workbench/assets", workbenchAssets, { recursive: true });
