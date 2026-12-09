// The tools `swarmstorm <tool>` runs: name -> the self-contained entry the build writes (its old path under
// skills/, which the installed plugin still runs) and, for a tool that reads files beside it, those assets,
// both relative to this package. packages/cli copies them; nothing here imports a tool.

const SKILLS = "../../skills";

export const TOOLS = {
  "dependency-graph": {
    source: "dependency-graph/dependency-graph.mjs",
    entry: `${SKILLS}/architecture/dependency-graph/scripts/graph.mjs`,
    summary: "a project's dependency graph, parsed by dependency-cruiser, as Mermaid",
  },
  "net-lines": {
    source: "net-lines/net-lines.mjs",
    entry: `${SKILLS}/architecture/simplify/scripts/net-lines.mjs`,
    summary: "net lines of the working tree against a base, code and tests apart",
  },
  "long-horizon-check": {
    source: "long-horizon-check/long-horizon-check.mjs",
    entry: `${SKILLS}/execute/long-horizon/scripts/check.mjs`,
    summary: "checks a long-horizon document: forbidden rows, elements not checked at the head",
  },
  "screaming-architecture-check": {
    source: "screaming-architecture-check/screaming-architecture-check.mjs",
    entry: `${SKILLS}/guides/guide-screaming-architecture/scripts/check.mjs`,
    summary: "how far folders and names stray from the product map, now and at a base",
  },
  "watch-agents": {
    source: "watch-agents/watch-agents.mjs",
    entry: `${SKILLS}/orchestrate/scripts/watch-agents.mjs`,
    summary: "one status line per running subagent",
  },
  decisions: {
    source: "decisions/decisions.mjs",
    entry: `${SKILLS}/plan/write-plan/scripts/decisions.mjs`,
    summary: "the decision ids of plans and boards, judged against each other and their citations",
  },
  rules: {
    source: "rules/rules.mjs",
    entry: `${SKILLS}/project/write-conventions/scripts/rules.mjs`,
    summary: "a conventions file's rules, the next free number, and every AGENTS EXCEPTION marker",
  },
  scope: {
    source: "scope/scope.mjs",
    entry: `${SKILLS}/review/pr-review/scripts/scope.mjs`,
    summary: "a review scope resolved to a file list",
  },
  comments: {
    source: "comments/comments.mjs",
    entry: `${SKILLS}/review/recurring-review-findings/scripts/comments.mjs`,
    summary: "the thread openers of a repository's pull request reviews, by people",
  },
  "watched-browser": {
    source: "watched-browser/watched-browser.mjs",
    entry: `${SKILLS}/verify/verification-skill-create/scripts/watched-browser.mjs`,
    summary: "a headed Chromium kept running, which the person and every agent see at once",
  },
  "workbench-page": {
    source: "workbench/scripts/page.mjs",
    entry: `${SKILLS}/workbench/create-workbench/scripts/page.mjs`,
    summary: "a workbench page, its assets inlined",
    assets: [
      "../assets/basecoat/basecoat.min.css",
      "../assets/basecoat/basecoat.min.js",
      "../assets/basecoat/LICENSE.md",
      "../assets/basecoat/VERSION",
      "../assets/bench/bench.js",
      "../assets/json-tree/json-tree.css",
      "../assets/json-tree/json-tree.js",
    ],
  },
  "workbench-data-folder": {
    source: "workbench/scripts/data-folder.mjs",
    entry: `${SKILLS}/workbench/create-workbench/scripts/data-folder.mjs`,
    summary: "a workbench's data folder",
  },
};
