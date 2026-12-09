// Writes each tool back, bundled, to its old path under skills/ (and the workbench assets to theirs), so the
// installed plugin runs it unchanged; the outputs are committed, like the companions' dist-cli.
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
