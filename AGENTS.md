# AGENTS.md

Conventions of the swarmstorm repository: the decisions a fresh agent would otherwise
guess differently. A rule may be deviated from at a specific site with a comment
beginning `AGENTS EXCEPTION (rule N):` and the reason; without one, deviation is a
review finding. When a decision made during a session would pass the five filters of
the `write-conventions` skill (contested, recurring, consequential, checkable, not
tool-enforceable), say so in chat before the session ends and propose the rule, in
that skill's shape; it is written here only on the person's yes.

## Architecture (context you must not break)

Every skill is one folder under `skills/`, opening on a `SKILL.md`; supporting files
sit beside it, situational ones under `references/`. **The group says who the skill is for**:
three doors for the person, `align/` (one understanding: interview, brainstorm, sketch,
prototype, brainswarm, conventions), `build/` (getting it done: propose-run, task-swarm, plans,
long-horizon, workbenches) and `check/` (is it right: verification, review, the rework audits);
and two for agents only, never asked for by the person and hidden from the `/` menu
(`user-invocable: false`): `agent/` (orchestrate, orchestrate-plan, swarm-board, aiview,
write-diagrams, cold-read, point-at) and `guides/` (the coding guides). A description opens on
its group's word: `Align:`, `Build:`, `Check:`, or `For agents:`.
`skills/` carries prompts only, no code; `packages/` holds the code,
npm workspaces published as the package `swarmstorm`, which the skills run through `npx`.
`agent/swarm-board` and `agent/aiview` are the skills of the two tools, whose code is
aiview (`packages/aiview/`), a CLI, the document server and the one UI, drawing the
documents and the board; and swarm (`packages/swarm-board/`, the board every plan
runs on), a CLI, a board server and one link per member, with no page of its own. The board
server alone opens swarm's store; each member's link carries its calls over one WebSocket to
it. aiview reads the board only through `packages/swarm-board/src/client/reader.ts`, a
client of that server, imported from the workspace and bundled into aiview's build; never `board.ts` or SQL, and swarm
never imports aiview. The plugin sees a group only through the `skills`
list in `.claude-plugin/plugin.json`: the default scan reads one level under `skills/`,
so a group left off the list ships none of its skills, and `claude plugin validate`
passes all the same. What runs for a user is the plugin cache, not this checkout; a
change reaches anyone only through a release (`RELEASING.md`). Documents the skills
produce live in the data home, never here.

**This checkout is the only place this repository is edited.** The plugin cache under
`<claude home>/plugins/marketplaces/swarmstorm` is a clone of the same remote, with the
same branches and the same push rights, which is exactly the trap: work committed there
is real, is pushed, and leaves this checkout silently behind. It happened on 2026-09-10
— three releases were made in the cache, and this checkout then lacked a skill whose
file the person was looking for. Refresh the cache with
`claude plugin marketplace update swarmstorm`; never write to it.

## Skills

Before writing or rewording a skill or an agent definition, read `TAXONOMY.md`: the field's terms and how an instruction is written.

1. **MUST reference another skill by its name alone, the `<name>` skill.** The harness resolves a skill by name wherever it is installed; a path, relative or absolute, breaks on the next layout and is paid for at every load. A file inside another skill is named as that skill's `references/<topic>.md` or `scripts/<name>`.

2. **MUST keep in `SKILL.md` only what every use of the skill needs, and put what one situation needs in `references/<topic>.md`, named in `SKILL.md` at the point where the situation arises, with the condition to read it stated there.** Everything in `SKILL.md` is paid for at every load, and a condition written inside a reference is read only by an agent that has already opened it. `skills/agent/aiview/references/`, `skills/build/write-plan/references/`, `skills/align/design-prototype/references/`.

3. **MUST write a description as the trigger and nothing else: what activates the skill, what it produces, what it excludes.** Method, mechanics and instructions to a loaded agent belong in the body, and the body carries no "when to use" section of its own. The router reads only the description; the agent reads the body only after.

4. **MUST give a protocol one owner and have every other skill point at it, never restate it.** Two copies drift, and the reader has to work out which lies. The tracker is `skills/build/write-plan/references/tracker.md`; diagram discipline is `skills/agent/write-diagrams/`; a sketch (a page made to align on one question) is `skills/align/sketch/`; the interview is `skills/align/interview/`; the index contract is `skills/agent/aiview/`; the board protocol is `skills/agent/swarm-board/`; the run protocols (build-verify, idea-to-outcome, prototype-loop, brainstorm, debate, council, red-team, editorial), the charter, dispatch, briefs, roles, watching and the findings table are `skills/agent/orchestrate/`; the run's proposal, built on the closest protocol, and the handoff to an orchestrator (Claude Code, Codex, Cursor) are `skills/build/propose-run/`; a long-horizon document (its elements, statuses and resume) is `skills/build/long-horizon/`; what the tools need (Node, the allow rules) is the `swarm-board` skill's `references/setup.md`.

8. **MUST write a skill, its examples included, only in terms every project has, never a file, module or name from the project the change came from.** A skill loads in every project; a foreign name reads as a fact about the current codebase, and the agent looks for it. Abstract the case to the rule it taught, and the counterweight it needed.

9. **MUST put a protocol used by more than one kind of work in a skill named for no kind, never in the first kind that needed it.** A plan-named owner reads as plan-only, and the next kind copies it instead.

10. **MUST let a CLI verb's answer carry the next step it asks for, and have the skill say only to read that answer and why.** A step written in both drifts, and the agent follows whichever it read last. The swarm-board skill's `references/worker.md` names the verbs and their exits; the commands to run next are in their output.

11. **MUST NOT ship a harness hook (`hooks/hooks.json`, a `hooks` key in the plugin manifest, any PreToolUse, PostToolUse, Stop or other event hook), nor write to the person's harness settings (`settings.json`, `settings.local.json`, user or project).** A plugin hook runs in every session on the machine, in every project, whether or not a skill of this collection is in use, and a settings change outlives the session that made it. What a skill needs from the agent goes through the skill, its CLI's answers and the agent's own tools. A swarm member hears the board through its own listener or its own wait, and the orchestrator may always message a member directly; no skill forbids that.

12. **MUST name one concept with one word across the skills, the CLI and its answers: a `seat` is a place in a run (a worker, a verifier, a brainswarm role are seats), a `member` is the agent holding a seat, a `slice` is only a plan's cut of work, which a seat carries out; never `runner`.** Two words for one thing read as two things, and an agent looks for the second. A seat's role may be absent; the seats file always exists, empty for a run with none declared. These words are rows of the product map, `.claude/skills/guide-product-map/SKILL.md`; a new concept's word is added there.

19. **MUST end a skill listed in `ci/skill-checklists.test.mjs` on `## Completion checklist`, its last `## ` section: at most one lead-in line, then one to six items `- [ ] <step or section> · <evidence>`, each ticked only with that evidence or marked N/A with the reason; an item points at its step, a section by its name in italics, and names its evidence, never restates the step or gives a command.** Agents drop steps of a long skill, and the last section is what they read before closing; the list holds only the steps easily dropped, since every load pays for it. An item that restates its step is the step written twice, and the copies drift (rule 4); one that gives a command takes the place of the check's own answer, which carries its next step (rule 10). The test holds the grammar, and that each section an item names is still in the skill. A skill is added to its list, in the same change that gives it a checklist, when its output is one a person approves or acts on: a plan, a roadmap, a review, a prototype, a workbench, a verification skill, a repository document; never a skill whose steps are split between the session and an orchestrator, where the list would reach the wrong agent.

## aiview

5. **MUST bundle a new runtime dependency into the package's build through `packages/aiview/build.mjs`, never require `node_modules` at runtime.** The npm package `swarmstorm` declares no dependencies; a bare import fails only for users. `parse5` and `mermaid` are bundled this way, the checker as its own bundle.

6. **MUST bump `version` to the same value in `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` and the package `swarmstorm`, before pushing `main`.** Without the bump no existing user receives the change, and the skills' `npx` reaches the package at the plugin's major. The sequence is `RELEASING.md`.

15. **MUST take a helper aiview shares with swarm-board (process spawn, liveness, git, paths, the data home) from `packages/swarm-board/src/host/`, imported as a workspace module, never a copy in aiview.** Copies drift: `isAlive` existed five times with two behaviours. aiview still reaches the board's data only through `client/reader.ts`.

## swarm-board

13. **MUST write a command or next-step line a member reads in the answer module (`packages/swarm-board/src/cli/answer/`: wording in `wording.ts`, the choice in `rules.ts`), never in a verb or a board event.** Each verb writing its own lines is what repeated the phase three times and set verbs contradicting each other; fixed per verb, the fixes looped. The sites predating the rule are counted by `packages/swarm-board/tests/answer-ratchet.test.ts`, whose baseline only falls.

14. **MUST keep swarm-board's units (`packages/swarm-board/src/`) in one layer order, bottom to top: `host/`, `contract/` and `store/`, `link/` and `packs/`, `board/`, `client/` and `server/`, `cli/`; a unit imports only units of a lower row, never one of its own row, and `host/` only `node:*`.** An upward import is a ring: one change lands in every unit at once. `packages/swarm-board/tests/layers.test.ts` holds the ranks; the bench's `layers --full` reads 0 upward.

## Code

16. **MUST put the companions' product code under its feature's home, named in the product's words, as `.claude/skills/guide-product-map/SKILL.md` maps them (under `packages/<tool>/`, layer, then feature: `board/<feature>/`, `cli/verbs/<feature>/`, `app/board/<feature>/`); storage, transport, process and the answer wording stay in the map's horizontal folders; `node packages/tools/screaming-architecture-check/screaming-architecture-check.mjs` exits 0 before a merge.** A verb's code spread over folders named for mechanism is found only by reading them all, and a code word that differs from the verb's reads as a second concept. A new verb, screen or concept is a row or alias of the map in the same change; the bench's `check` reports the checker's new violations.

17. **MUST put executable code under `packages/`, published as the npm package `swarmstorm`, never under `skills/`; `skills/` carries no code.** `packages/cli` is the published npm package `swarmstorm`; swarm-board, aiview and tools are private workspaces bundled into it. The plugin directory refuses code from an organization that is not Verified, and code inside a prompt bundle is released and reviewed as text. `ci/directory-gate.mjs` fails the directory tree on any file that is not a prompt or an image.

18. **MUST keep the CLI additive within a major: a verb, flag or `--json` field a skill writes is never removed or renamed before the next major; the release gate checks it.** The skills run `npx -y swarmstorm@<major>`, so a person on an older plugin runs the newest CLI of that major; a removal breaks their skills with no release of theirs.

## Documents

7. **MUST NOT commit a board, spec, plan, prototype or report to this repository.** They are working material and go to the data home through `aiview path`; a document in the tree gets reviewed, goes stale and outlives its use. The README, `VISION.md`, `RELEASING.md` and `TAXONOMY.md` are deliverables and belong here.
