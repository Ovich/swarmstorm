import { build } from "esbuild";

// The skill folder the plugin ships: the bundle is written there, beside aiview.mjs.
const SKILL_HOME = "../../skills/companions/aiview";

// CLI + server bundle. No runtime TS loader: aiview.mjs execs this output.
await build({
  entryPoints: ["src/cli/index.ts"],
  outfile: `${SKILL_HOME}/dist-cli/cli.mjs`,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  sourcemap: false,
  logLevel: "info",
});

