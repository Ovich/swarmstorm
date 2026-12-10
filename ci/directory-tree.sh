#!/usr/bin/env bash
# Copies into <out> what the plugin ships, which holds no code (the tools are the npm package
# `swarmstorm`, run through npx): the skills, the agents, the Claude manifest and its icon,
# LICENSE, and a short README of its own (the full one carries install commands the directory's
# scan flags). ci/directory-gate.mjs then checks it holds only prompts and the icon.
# FULL_ONLY: skills left out to stay under the directory's 500 KiB of text for an organization
# that is not Verified; they ship in the full plugin (our own marketplace).
# The plugin directory's validation times out on the whole repository; it validates this.
# Usage: ci/directory-tree.sh <out>   (run from the repository root)
set -euo pipefail
FULL_ONLY=(
  skills/architecture/complexity-rework
  skills/architecture/screaming-architecture-rework
  skills/architecture/simplify-rework
  skills/review/recurring-review-findings
  skills/alignment/whiteboard-defense
)
out=${1:?usage: directory-tree.sh <out>}
mkdir -p "$out"
git archive HEAD skills agents .claude-plugin/plugin.json .claude-plugin/icon.png LICENSE | tar -x -C "$out"
cd "$out"
rm -rf "${FULL_ONLY[@]}"
cat > README.md <<'EOF'
# Swarmstorm

Multi-agent orchestration for Claude Code: parallel coding agents that settle shared files before
the merge, QA agents that test the running app, clickable prototypes, workbenches and live plans,
on your own subscription. The full guide is at https://github.com/Ovich/swarmstorm.

## What it runs, and what it sends

- Two local tools, aiview (the documents and the board, in your browser) and the swarm board,
  come from the npm package `swarmstorm`, which the skills run as `npx -y swarmstorm@2`: the
  newest release of the package's major version 2, the same major as this plugin. Node 22.5 or
  later is required; this plugin carries prompts only. Their servers listen on 127.0.0.1 only.
  No telemetry, no account, no API key.
- The board reads your agents' session transcripts under ~/.claude/projects to show their state;
  nothing read there leaves your machine.
- aiview's page loads two libraries from cdn.jsdelivr.net, at pinned versions, when a document
  needs them: mermaid for diagrams, shiki for code.
- Two skills reach the network when an agent runs their script: dependency-graph (npm, first
  run) and pr-review (GitHub, through gh).
- No hooks, no event handlers, no change to your settings.

## The full plugin

This directory edition leaves out five skills to stay within the directory's size limit:
complexity-rework, screaming-architecture-rework, simplify-rework, recurring-review-findings and
whiteboard-defense. A skill that names one of them works without it. To get all of them, install
from the project's own marketplace:

    /plugin marketplace add Ovich/swarmstorm
    /plugin install swarmstorm@swarmstorm

MIT licensed. Source, tests and build: https://github.com/Ovich/swarmstorm
EOF
