// Lays out dist/ as the plugin lays out the companions, so the bundles run here as they run there:
//   dist/.claude-plugin/plugin.json   the collection's version, which aiview reports (collectionVersion)
//   dist/swarm-board/                 swarm.mjs + dist-cli/, beside dist/aiview/ as swarm looks for it
//   dist/aiview/                      aiview.mjs + dist-cli/ + dist/ (the UI)
//   dist/tools/<name>.mjs             each tool packages/tools lists, and dist/tools.json for --help
// LICENSE is the repository's, copied beside package.json, where npm pack takes it from.
// The companions' bundles are the committed ones under skills/companions/ (release-check proves them built).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const packageRoot = import.meta.dirname;
const repoRoot = path.resolve(packageRoot, "..", "..");
const out = path.join(packageRoot, "dist");
const { version } = JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"));

const companionFiles = {
  "swarm-board": ["swarm.mjs", "dist-cli"],
  aiview: ["aiview.mjs", "dist-cli", "dist"],
};

fs.copyFileSync(path.join(repoRoot, "LICENSE"), path.join(packageRoot, "LICENSE"));
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, ".claude-plugin"), { recursive: true });
fs.writeFileSync(path.join(out, ".claude-plugin", "plugin.json"), `${JSON.stringify({ name: "swarmstorm", version }, null, 2)}\n`);

for (const [companion, files] of Object.entries(companionFiles)) {
  for (const file of files) {
    const from = path.join(repoRoot, "skills", "companions", companion, file);
    if (!fs.existsSync(from)) throw new Error(`${from} missing: build packages/${companion} first`);
    fs.cpSync(from, path.join(out, companion, file), { recursive: true });
  }
}

/** The tools packages/tools exports: name -> { entry, summary, assets? }; entry relative to that package, each asset
 *  relative to its entry's folder (the shape agreed with packages/tools). */
async function toolsListed() {
  const index = path.join(repoRoot, "packages", "tools", "index.mjs");
  if (!fs.existsSync(index)) return {};
  return (await import(pathToFileURL(index).href)).TOOLS ?? {};
}

const tools = await toolsListed();
const toolsHome = path.join(repoRoot, "packages", "tools");
const listed = {};
for (const [name, tool] of Object.entries(tools)) {
  const entryDir = path.dirname(path.join(toolsHome, tool.entry));
  fs.mkdirSync(path.join(out, "tools", name), { recursive: true });
  fs.cpSync(path.join(toolsHome, tool.entry), path.join(out, "tools", name, path.basename(tool.entry)));
  for (const asset of tool.assets ?? []) {
    fs.cpSync(path.join(entryDir, asset), path.join(out, "tools", name, asset), { recursive: true });
  }
  listed[name] = { entry: `${name}/${path.basename(tool.entry)}`, summary: tool.summary ?? "" };
}
fs.mkdirSync(path.join(out, "tools"), { recursive: true });
fs.writeFileSync(path.join(out, "tools.json"), `${JSON.stringify(listed, null, 2)}\n`);
console.log(`swarmstorm ${version}: dist/ holds swarm-board, aiview and ${Object.keys(listed).length} tool(s)`);
