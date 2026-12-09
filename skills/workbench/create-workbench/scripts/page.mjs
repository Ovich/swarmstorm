// workbench/scripts/page.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join as join2 } from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";

// help.mjs
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
function isProgram(moduleUrl) {
  const program = process.argv[1] && resolve(process.argv[1]).toLowerCase();
  return program === fileURLToPath(moduleUrl).toLowerCase();
}
function answerHelp(usage, moduleUrl) {
  const asked = process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h");
  if (!asked || !isProgram(moduleUrl)) return;
  process.stdout.write(`${usage.trim()}
`);
  process.exit(0);
}

// workbench/scripts/page.mjs
answerHelp(
  'usage: swarmstorm workbench-page <file.workbench.html> --label "<label>" [--replace]\nWrites a workbench page, Basecoat, jsonTree and bench inlined; --replace swaps the code block of an existing page.',
  import.meta.url
);
var args = process.argv.slice(2);
var out = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--label");
var label = args[args.indexOf("--label") + 1];
if (!out || !args.includes("--label") || !label) {
  console.error('usage: node page.mjs <file.workbench.html> --label "<label>" [--replace]');
  process.exit(2);
}
if (!out.endsWith(".workbench.html")) {
  console.error(`page.mjs: ${out} must end in .workbench.html, so aiview files it as kind workbench`);
  process.exit(2);
}
var BENCH_CODE = /<!-- bench-code -->[\s\S]*?<!-- \/bench-code -->/;
var replace = args.includes("--replace");
var benchCode = `<!-- bench-code -->
<script>
  // ---- the bench: draws its views with the bench loader (bench.view, bench.run, \u2026) ----
</script>
<!-- /bench-code -->`;
if (existsSync(out)) {
  const kept = replace && readFileSync(out, "utf8").match(BENCH_CODE);
  if (!kept) {
    console.error(replace ? `page.mjs: ${out} has no <!-- bench-code --> block; --replace remakes only a bench page` : `page.mjs: ${out} exists; change the bench, or remake its page with --replace`);
    process.exit(1);
  }
  benchCode = kept[0];
} else if (replace) {
  console.error(`page.mjs: ${out} does not exist; --replace remakes an existing page`);
  process.exit(1);
}
var assets = join2(dirname(fileURLToPath2(import.meta.url)), "../assets/basecoat");
var css = readFileSync(join2(assets, "basecoat.min.css"), "utf8").replace(/<\/style/gi, "<\\/style");
var js = readFileSync(join2(assets, "basecoat.min.js"), "utf8").replace(/<\/script/gi, "<\\/script");
var jsonTreeDir = join2(assets, "../json-tree");
var treeCss = readFileSync(join2(jsonTreeDir, "json-tree.css"), "utf8");
var treeJs = readFileSync(join2(jsonTreeDir, "json-tree.js"), "utf8").replace(/<\/script/gi, "<\\/script");
var benchJs = readFileSync(join2(assets, "../bench/bench.js"), "utf8").replace(/<\/script/gi, "<\\/script");
var text = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${text(label)}</title>
<style data-basecoat>${css}</style>
<style data-json-tree>${treeCss}</style>
<style data-identity>
  /* aiview's identity on Basecoat's variables, so the bench reads as part of the viewer:
     signal blue the one accent, cool greys, Inter at 13px. */
  :root {
    --radius: 8px;
    --background: #f6f7f9; --foreground: #161a22;
    --card: #ffffff; --card-foreground: #161a22; --popover: #ffffff; --popover-foreground: #161a22;
    --primary: #3355e0; --primary-foreground: #ffffff;
    --secondary: #eef0f3; --secondary-foreground: #161a22;
    --muted: #eef0f3; --muted-foreground: #5b6474;
    --accent: #e8edfd; --accent-foreground: #3355e0;
    --destructive: #c7354a; --border: #e1e4ea; --input: #e1e4ea; --ring: #3355e0;
    --sidebar: #fbfbfc; --sidebar-foreground: #161a22; --sidebar-primary: #3355e0; --sidebar-primary-foreground: #ffffff;
    --sidebar-accent: #e8edfd; --sidebar-accent-foreground: #3355e0; --sidebar-border: #e1e4ea; --sidebar-ring: #3355e0;
    --ok: #17865a; --warn: #b86e00; --danger: #c7354a;
    --font-sans: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
    --default-font-family: var(--font-sans);
    --font-mono: "JetBrains Mono", "Cascadia Code", ui-monospace, monospace;
    --default-mono-font-family: var(--font-mono);
  }
  .dark {
    --background: #0f1218; --foreground: #e7eaf0;
    --card: #161a22; --card-foreground: #e7eaf0; --popover: #161a22; --popover-foreground: #e7eaf0;
    --primary: #6d86ff; --primary-foreground: #0f1218;
    --secondary: #1d222c; --secondary-foreground: #e7eaf0;
    --muted: #1d222c; --muted-foreground: #98a1b2;
    --accent: #1d2645; --accent-foreground: #6d86ff;
    --destructive: #f0687c; --border: #262c38; --input: #262c38; --ring: #6d86ff;
    --sidebar: #12151c; --sidebar-foreground: #e7eaf0; --sidebar-primary: #6d86ff; --sidebar-primary-foreground: #0f1218;
    --sidebar-accent: #1d2645; --sidebar-accent-foreground: #6d86ff; --sidebar-border: #262c38; --sidebar-ring: #6d86ff;
    --ok: #3cc28a; --warn: #e3a23b; --danger: #f0687c;
  }
</style>
<style>
  body { margin: 0; background: var(--background); color: var(--foreground);
    font: 13px/1.5 var(--font-sans); -webkit-font-smoothing: antialiased; }
  .bench-bar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: 12px;
    min-height: 44px; padding: 6px 20px; border-bottom: 1px solid var(--border); background: var(--card); }
  .bench-label { font-weight: 600; font-size: 13px; white-space: nowrap; }
  .bench-tools { display: flex; flex: 1; flex-wrap: wrap; align-items: center; gap: 8px; }
  .bench { padding: 16px; }
</style>
</head>
<body>
<header class="bench-bar" data-component="BenchBar">
  <span class="bench-label">${text(label)}</span>
  <div class="bench-tools" id="bench-tools"></div>
</header>
<main class="bench" id="bench"></main>
<script data-basecoat>${js}</script>
<script data-json-tree>${treeJs}</script>
<script data-bench>${benchJs}</script>
<script>
  // aiview forces its theme by rewriting the media query text, this one included, so the
  // page follows the viewer's switch as well as the machine's.
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const applyScheme = () => document.documentElement.classList.toggle("dark", scheme.matches);
  applyScheme();
  scheme.addEventListener("change", applyScheme);
</script>
${benchCode}
</body>
</html>
`;
writeFileSync(out, page);
console.log(`wrote ${out} (${Math.round(page.length / 1024)} KB)`);
