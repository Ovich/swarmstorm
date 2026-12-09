#!/usr/bin/env bash
# Copies into <out> the strict minimum the plugin runs from: the skills' prompts and images (no
# code, no build output), the Claude manifest and its icon, LICENSE, and a
# short README of its own (the full one carries install commands the directory's scan flags).
# The plugin directory's validation times out on the whole repository; it validates this.
# Usage: scripts/directory-tree.sh <out>   (run from the repository root)
set -euo pipefail
out=${1:?usage: directory-tree.sh <out>}
mkdir -p "$out"
git archive HEAD skills agents .claude-plugin/plugin.json .claude-plugin/icon.png LICENSE | tar -x -C "$out"
cd "$out"
# Only prompts and images ship (scripts/directory-gate.mjs holds the list): the tools are the npm
# package `swarmstorm`, run through npx, never code inside the plugin.
rm -rf skills/companions/*/dist skills/companions/*/dist-cli
find . -type f -name package.json -delete
find . -type f ! \( -iname '*.md' -o -iname '*.txt' -o -iname '*.json' -o -iname '*.yaml' -o -iname '*.yml' \
  -o -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.gif' -o -iname '*.webp' -o -iname '*.ico' \
  -o -name LICENSE -o -name README \) -delete
find . -type d -empty -delete
cat > README.md <<'EOF'
# Swarmstorm

Multi-agent orchestration for Claude Code: parallel coding agents that settle shared files before
the merge, QA agents that test the running app, clickable prototypes, workbenches and live plans,
on your own subscription. The full guide is at https://github.com/Ovich/swarmstorm.

## What it runs, and what it sends

- Two local tools, aiview (the documents and the board, in your browser) and the swarm board,
  come from the npm package `swarmstorm`, run through `npx swarmstorm@<version>` at the plugin's
  own version (Node 22.5 or later required); this plugin carries prompts only. Their servers listen on 127.0.0.1 only. No telemetry, no account,
  no API key.
- The board reads your agents' session transcripts under ~/.claude/projects to show their state;
  nothing read there leaves your machine.
- aiview's page loads two libraries from cdn.jsdelivr.net, at pinned versions, when a document
  needs them: mermaid for diagrams, shiki for code.
- Three skills reach the network when an agent runs their script: dependency-graph (npm, first
  run), pr-review and recurring-review-findings (GitHub, through gh).
- No hooks, no event handlers, no change to your settings.

MIT licensed. Source, tests and build: https://github.com/Ovich/swarmstorm
EOF
