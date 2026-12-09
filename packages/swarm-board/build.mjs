import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

/** codebase-rework#D10: the board's migrations inlined in place of `store/migrations.ts`, which reads them from disk in
 *  source, so the bundle stays one file. The same files, in the same name order. */
const inlineMigrations = {
  name: "inline-migrations",
  setup(b) {
    b.onLoad({ filter: /[\\/]src[\\/]store[\\/]migrations\.ts$/ }, (args) => {
      const dir = path.join(path.dirname(args.path), "migrations");
      const texts = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort().map((f) => fs.readFileSync(path.join(dir, f), "utf8"));
      return { contents: `export const MIGRATIONS = ${JSON.stringify(texts)};`, loader: "js" };
    });
  },
};


// T15: the version the bundle declares, beside it: the wire contract's major (WIRE_MAJOR in src/contract/wire.ts)
// and the collection's release (.claude-plugin/plugin.json). A server serves its release and older ones of its major.
const declaredWireMajor = Number(/^export const WIRE_MAJOR = (\d+);$/m.exec(fs.readFileSync("src/contract/wire.ts", "utf8"))?.[1]);
if (!Number.isInteger(declaredWireMajor)) throw new Error("build: no WIRE_MAJOR in src/contract/wire.ts");
const { version: release } = JSON.parse(fs.readFileSync("../../.claude-plugin/plugin.json", "utf8"));

/** Council condition 3: every `--flag` the CLI's source names, a superset of what it reads; a flag outside it is
 *  answered as one this version does not know (args.ts). */
function knownFlags() {
  const flags = new Set();
  for (const file of fs.readdirSync("src", { recursive: true })) {
    if (!file.endsWith(".ts")) continue;
    for (const [flag] of fs.readFileSync(path.join("src", file), "utf8").matchAll(/--[a-z][a-z0-9-]*/g)) flags.add(flag);
  }
  return [...flags].sort();
}

// CLI bundle. No runtime TS loader and no node_modules at runtime: swarm.mjs execs this output.
// `--outfile <path>` writes it elsewhere (the test that runs the bundle alone).
const at = process.argv.indexOf("--outfile");
await build({
  entryPoints: ["src/cli/index.ts"],
  outfile: at > 0 ? process.argv[at + 1] : "dist-cli/cli.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  // ws is CommonJS: its require() of node builtins needs a real require in the ESM bundle (D18)
  banner: { js: 'import { createRequire as __swarmRequire } from "node:module"; const require = __swarmRequire(import.meta.url);' },
  plugins: [inlineMigrations],
  define: { __SWARM_KNOWN_FLAGS__: JSON.stringify(knownFlags()) },
  sourcemap: false,
  logLevel: "info",
});
// beside the bundle written, whichever --outfile named
const bundleDir = path.dirname(at > 0 ? process.argv[at + 1] : "dist-cli/cli.mjs");
fs.writeFileSync(path.join(bundleDir, "version.json"), `${JSON.stringify({ wire: declaredWireMajor, release }, null, 2)}\n`);
