// The tools `swarmstorm <tool>` runs: name -> the self-contained entry the build writes under this package's
// dist/ and, for a tool that reads files beside it, those assets, both relative to this package. packages/cli copies them; nothing here imports a tool.

const BUILT = "dist";

export const TOOLS = {
  "dependency-graph": {
    source: "dependency-graph/dependency-graph.mjs",
    entry: `${BUILT}/architecture/dependency-graph/scripts/graph.mjs`,
    summary: "a project's dependency graph, parsed by dependency-cruiser, as Mermaid",
  },
  "net-lines": {
    source: "net-lines/net-lines.mjs",
    entry: `${BUILT}/architecture/simplify/scripts/net-lines.mjs`,
    summary: "net lines of the working tree against a base, code and tests apart",
  },
  "long-horizon-check": {
    source: "long-horizon-check/long-horizon-check.mjs",
    entry: `${BUILT}/execute/long-horizon/scripts/check.mjs`,
    summary: "checks a long-horizon document: forbidden rows, elements not checked at the head",
  },
  "screaming-architecture-check": {
    source: "screaming-architecture-check/screaming-architecture-check.mjs",
    entry: `${BUILT}/guides/guide-screaming-architecture/scripts/check.mjs`,
    summary: "how far folders and names stray from the product map, now and at a base",
  },
  "watch-agents": {
    source: "watch-agents/watch-agents.mjs",
    entry: `${BUILT}/orchestrate/scripts/watch-agents.mjs`,
    summary: "one status line per running subagent",
  },
  decisions: {
    source: "decisions/decisions.mjs",
    entry: `${BUILT}/plan/write-plan/scripts/decisions.mjs`,
    summary: "the decision ids of plans and boards, judged against each other and their citations",
  },
  rules: {
    source: "rules/rules.mjs",
    entry: `${BUILT}/project/write-conventions/scripts/rules.mjs`,
    summary: "a conventions file's rules, the next free number, and every AGENTS EXCEPTION marker",
  },
  scope: {
    source: "scope/scope.mjs",
    entry: `${BUILT}/review/pr-review/scripts/scope.mjs`,
    summary: "a review scope resolved to a file list",
  },
  comments: {
    source: "comments/comments.mjs",
    entry: `${BUILT}/review/recurring-review-findings/scripts/comments.mjs`,
    summary: "the thread openers of a repository's pull request reviews, by people",
  },
  feedback: {
    source: "feedback/feedback.mjs",
    entry: `${BUILT}/feedback/scripts/feedback.mjs`,
    summary: "a note about swarmstorm itself (a bug, a friction, an idea), kept on this machine for the person",
  },
  install: {
    source: "install/install.mjs",
    entry: `${BUILT}/install/scripts/install.mjs`,
    summary: "keeps swarmstorm in the data home, so commands run with node instead of npx; on the person's word",
  },
  "watched-browser": {
    source: "watched-browser/watched-browser.mjs",
    entry: `${BUILT}/verify/verification-skill-create/scripts/watched-browser.mjs`,
    summary: "a headed Chromium kept running, which the person and every agent see at once",
  },
  "workbench-page": {
    source: "workbench/scripts/page.mjs",
    entry: `${BUILT}/workbench/create-workbench/scripts/page.mjs`,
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
    entry: `${BUILT}/workbench/create-workbench/scripts/data-folder.mjs`,
    summary: "a workbench's data folder",
  },
};
