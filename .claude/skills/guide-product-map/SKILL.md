---
name: guide-product-map
description: "Use when code is added, moved or named in this repository's companions (swarm-board, aiview): a verb, a screen, a module, a folder or an identifier. Produces the code placed under its feature's home and named in the product's words, as the map below says. Not for skills' text, tests' own names, or the release bundles."
paths: ["packages/**/*.{ts,tsx,js,mjs}"]
---

# Guide: product map

**Applies** to every source file of the two companions: where it lives and what its names say.

## Shaping step

1. Name the entry the change serves: a verb of `swarm --help`, `swarm --help code` or `aiview --help`, or an aiview screen. A concept the answers name without a verb is a word of the feature that owns it; an alias sits with its verb.
2. Find its row below; put the code under one of its homes, the CLI side in the `cli/verbs/<feature>/` home, the board side in the `board/<feature>/` home, the page side in the `app/<feature>/` home.
3. Storage, transport, process, the answer wording (`cli/answer/`, AGENTS rule 13) and the page's chrome stay in the horizontal folders.
4. Name files and identifiers with the row's words; never a retired one, never a word no entry reaches. A new verb, screen or concept is a new row or alias here, in the same change.

## Ok at merge

- Every new or moved file sits under its feature's home or a horizontal folder.
- No new folder beside the homes that is neither a home nor horizontal.
- No retired word in a new path or identifier.
- A new verb, screen or concept has its row or alias.

## Map

| word | entries | home | retired |
|---|---|---|---|
| run, runs, retention, orchestrators | open, seat, close, reopen, pause, resume, status | packages/swarm-board/src/board/run, packages/swarm-board/src/cli/verbs/run, packages/aiview/app/board/run | |
| members, member, liveness, guides | join, end, roster, doing, link | packages/swarm-board/src/board/members, packages/swarm-board/src/cli/verbs/members, packages/aiview/app/board/members | runner |
| conversation, mention, mentions, talk, messages, delivery | post, agree, endorse, tell, read, thread, wait | packages/swarm-board/src/board/conversation, packages/swarm-board/src/cli/verbs/conversation, packages/aiview/app/board/conversation | |
| phases, owing, all-done | phase, done | packages/swarm-board/src/board/phases, packages/swarm-board/src/cli/verbs/phases, packages/aiview/app/board/phases | |
| code, claim, claims, conflicts, overlap, worktrees, check | merge-lock, merged, worktree, checkout | packages/swarm-board/src/packs/code, packages/swarm-board/src/cli/verbs/code, packages/aiview/app/board/code | |
| board | board, Board | packages/swarm-board/src/board, packages/aiview/src/board, packages/aiview/app/board | |
| documents, document | add, open, update, list, remove, move, path, Documents, Sketches, Pinned | packages/aiview/src/documents, packages/aiview/app/documents | |
| projects, project | project | packages/aiview/src/projects | |
| pending | pending, Pending | packages/aiview/src/pending, packages/aiview/app/pending | |
| prototype | components, check, show, Prototype | packages/aiview/src/prototype, packages/aiview/app/prototype | |
| plan, tracker, slice | plan, tracker | packages/aiview/src/plan | |
| workbench, bench | Workbench, workbench-page, workbench-data-folder | packages/aiview/app/workbench, packages/tools/workbench | |
| home | status, init | packages/aiview/src/home | |
| dependency-graph | dependency-graph | packages/tools/dependency-graph | |
| net-lines | net-lines | packages/tools/net-lines | |
| long-horizon-check | long-horizon-check | packages/tools/long-horizon-check | |
| screaming-architecture-check | screaming-architecture-check | packages/tools/screaming-architecture-check | |
| watch-agents | watch-agents | packages/tools/watch-agents | |
| decisions | decisions | packages/tools/decisions | |
| rules | rules | packages/tools/rules | |
| scope | scope | packages/tools/scope | |
| comments | comments | packages/tools/comments | |
| feedback | feedback, Feedback | packages/tools/feedback, packages/aiview/src/feedback, packages/aiview/app/feedback | |
| install | install | packages/tools/install | |
| watched-browser | watched-browser | packages/tools/watched-browser | |

`upkeep` (run) is not retired while `Board.upkeepIfDue` and `UPKEEP_EVERY_MS` hold the name (product-shape#D15); a new name says retention.

## Horizontal

- packages/swarm-board/src/host
- packages/swarm-board/src/contract
- packages/swarm-board/src/link
- packages/swarm-board/src/server
- packages/swarm-board/src/client
- packages/swarm-board/src/store
- packages/swarm-board/src/packs
- packages/swarm-board/src/cli
- packages/aiview/src/cli
- packages/aiview/src/server
- packages/aiview/src/store
- packages/aiview/src/host
- packages/aiview/src/contract
- packages/aiview/app/shell
- packages/aiview/app/ui
- packages/aiview/app/lib

## Stoplist

- open
- status
- path
- read
- check
