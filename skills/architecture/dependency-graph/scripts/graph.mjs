#!/usr/bin/env node

// dependency-graph/dependency-graph.mjs
import { execFileSync } from "node:child_process";
import { existsSync as existsSync2, mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join as join3, relative, resolve as resolve3 } from "node:path";

// dependency-graph/cruiser-install.mjs
import { existsSync, readFileSync } from "node:fs";
import { join, resolve, win32 } from "node:path";
var TYPESCRIPT_VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
function projectTypescriptVersion(root2) {
  for (let dir = root2; ; dir = resolve(dir, "..")) {
    const pkg = join(dir, "node_modules", "typescript", "package.json");
    if (existsSync(pkg)) {
      const version = String(JSON.parse(readFileSync(pkg, "utf8")).version);
      return TYPESCRIPT_VERSION.test(version) ? { version } : { refused: `${pkg} declares TypeScript version ${JSON.stringify(version)}, not a plain semver` };
    }
    if (resolve(dir, "..") === dir) return { version: "5" };
  }
}
function cruiserTypescriptVersion(projectVersion) {
  if (Number(projectVersion.split(".")[0]) < 7) return { version: projectVersion };
  return { version: "6", fallback: `TypeScript 6, as dependency-cruiser cannot load the project's TypeScript ${projectVersion}` };
}
var npmInstallArgs = (cache, cruiserVersion2, typescriptVersion) => [
  "install",
  "--silent",
  "--no-audit",
  "--no-fund",
  "--prefix",
  cache,
  `dependency-cruiser@${cruiserVersion2}`,
  `typescript@${typescriptVersion}`
];
function npmInvocation(npmArgs, { platform = process.platform, execPath = process.execPath, exists = existsSync } = {}) {
  if (platform !== "win32") return { program: "npm", argv: npmArgs };
  const npmCli = win32.join(win32.dirname(execPath), "node_modules", "npm", "bin", "npm-cli.js");
  if (!exists(npmCli)) return { refused: `no npm-cli.js at ${npmCli}` };
  return { program: execPath, argv: [npmCli, ...npmArgs] };
}

// help.mjs
import { join as join2, resolve as resolve2 } from "node:path";
import { fileURLToPath } from "node:url";
function isProgram(moduleUrl) {
  const program = process.argv[1] && resolve2(process.argv[1]).toLowerCase();
  return program === fileURLToPath(moduleUrl).toLowerCase();
}
function answerHelp(usage, moduleUrl) {
  const asked = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");
  if (!asked || !isProgram(moduleUrl)) return;
  process.stdout.write(`${usage.trim()}
`);
  process.exit(0);
}

// dependency-graph/dependency-graph.mjs
answerHelp(
  "usage: swarmstorm dependency-graph --root <folder> [--from <path>] [--to <path>] [--focus <path> --depth <n>] [--steps <n>] [--level <n>] [--only <regex>] [--exclude <regex>] [--title <text>] [--out <file.md>]\nA project's dependency graph, parsed by dependency-cruiser, as Mermaid (stdout without --out).",
  import.meta.url
);
var cruiserVersion = "18.5.0";
var core = "^(node:)?(assert|async_hooks|buffer|child_process|cluster|crypto|dgram|dns|events|fs|http|http2|https|module|net|os|path|perf_hooks|process|querystring|readline|stream|string_decoder|timers|tls|url|util|v8|vm|worker_threads|zlib)(/|$)";
var fail = (error, fix) => {
  console.log(JSON.stringify({ error, fix }));
  process.exit(1);
};
var args = process.argv.slice(2);
var option = (name) => {
  const at = args.indexOf(`--${name}`);
  return at === -1 ? void 0 : args[at + 1];
};
var root = resolve3(option("root") ?? ".");
if (!existsSync2(join3(root, "package.json")) && !existsSync2(join3(root, "tsconfig.json")))
  fail(`no package.json or tsconfig.json in ${root}`, "--root <the folder of the package to graph>");
var projectTs = projectTypescriptVersion(root);
if (projectTs.refused) fail(projectTs.refused, "fix or reinstall the project's typescript package, then run again");
var ts = cruiserTypescriptVersion(projectTs.version);
var cruiser = () => {
  const cache = join3(homedir(), ".cache", "swarmstorm-depgraph", `${cruiserVersion}-ts${ts.version}`);
  const bin = join3(cache, "node_modules", "dependency-cruiser", "bin", "dependency-cruiser.mjs");
  if (!existsSync2(bin)) {
    const installArgs = npmInstallArgs(cache, cruiserVersion, ts.version);
    const npm = npmInvocation(installArgs);
    if (npm.refused) fail(`could not find npm to install dependency-cruiser: ${npm.refused}`, `install it by hand, then run again: npm ${installArgs.join(" ")}`);
    mkdirSync(cache, { recursive: true });
    try {
      execFileSync(npm.program, npm.argv, { stdio: ["ignore", "ignore", "pipe"] });
    } catch (error) {
      fail(`could not install dependency-cruiser: ${String(error.stderr ?? error).split("\n")[0]}`, "check the network, then run again");
    }
  }
  return bin;
};
var from = option("from") ?? (existsSync2(join3(root, "src")) ? "src" : ".");
var exclude = ["node_modules", core, option("exclude")].filter(Boolean).join("|");
var cruiseArgs = [relative(root, resolve3(root, from)) || ".", "--no-config", "--do-not-follow", "node_modules", "--exclude", exclude, "--output-type", "mermaid"];
if (existsSync2(join3(root, "tsconfig.json"))) cruiseArgs.push("--ts-config", "tsconfig.json");
if (option("to")) cruiseArgs.push("--reaches", option("to"));
if (option("focus")) cruiseArgs.push("--focus", option("focus"), "--focus-depth", option("depth") ?? "1");
if (option("steps")) cruiseArgs.push("--max-depth", option("steps"));
if (option("level")) cruiseArgs.push("--collapse", option("level"));
if (option("only")) cruiseArgs.push("--include-only", option("only"));
var began = performance.now();
var mermaid;
try {
  mermaid = execFileSync(process.execPath, [cruiser(), ...cruiseArgs], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"]
  });
} catch (error) {
  fail(`dependency-cruiser failed: ${String(error.stderr ?? error).trim().split("\n")[0]}`, "check --root, --from and the regexes");
}
var edges = (mermaid.match(/-->/g) ?? []).length;
var nodes = (mermaid.match(/^\s*\w+\["[^"]*"\]\s*$/gm) ?? []).length;
if (nodes === 0) fail("the graph is empty", "--from must hold source files; widen --only or narrow --exclude");
var out = option("out");
if (!out) {
  if (ts.fallback) console.error(`parsed with ${ts.fallback}`);
  process.stdout.write(mermaid);
  process.exit(0);
}
var commit = (() => {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return "no git";
  }
})();
var shown = args.filter((each) => each !== "--out" && each !== out).join(" ");
writeFileSync(
  out,
  `# ${option("title") ?? `Dependency graph \xB7 ${basename(root)}${from === "." ? "" : `/${from}`}`}

Parsed at \`${commit}\` with dependency-cruiser ${cruiserVersion}${ts.fallback ? ` on ${ts.fallback}` : ""}: ${nodes} modules, ${edges} dependencies. Made again with:

\`\`\`sh
swarmstorm dependency-graph ${shown}
\`\`\`

\`\`\`mermaid
${mermaid.trim()}
\`\`\`
`
);
console.log(JSON.stringify({ out, nodes, edges, ms: Math.round(performance.now() - began), ...ts.fallback ? { typescript: ts.fallback } : {} }));
