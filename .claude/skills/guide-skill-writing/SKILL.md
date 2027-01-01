---
name: guide-skill-writing
description: "Use when a skill, an agent definition or one of their references is written or reworded in this repository. Produces short instructions in the field's professional terms, each behaviour described in one place. Not for code names (guide-product-map) or the CLI's answers."
paths: ["skills/**/*.md", "agents/*.md"]
---

# Guide: skill writing

**Applies** to every prompt the plugin ships: skills, their references, agent definitions.

## Shaping step

1. **Name the behaviour with the field's term** (*Terms*), then give the instruction. The term recalls the practice; the instruction says what this product asks of it.
2. **Find the section that owns it.** What one behaviour asks of each role stands together there; any other file points at it in one line.
3. **Write the instruction**: who acts, when, what they do; the reason only where an agent would otherwise choose differently; the exception that keeps it from being overapplied.
4. **Cut**: one idea per sentence, no story of the run that taught it, no term the reader must look up to act.

## Precedence

- **A product word wins over its field term** wherever an agent types it, or reads it on the board or in a plan: a worker is given a `done-when`, never "acceptance criteria".
- **Never two words for one concept** (AGENTS rule 12). A term replaces the phrase it improves in every file, in one change.
- **No term for its own sake**: where a plain verb says it exactly, keep the verb.

## Terms

| field term | what it names here | product word |
|---|---|---|
| acceptance criteria | what makes a task complete | `done-when` |
| delegation contract | goal, files, interface, boundary and done-when handed to one agent | `task`, `brief` |
| task decomposition | cutting work into independent units | `slice` (a plan's), `task` (a phase's) |
| coordination pattern | how the agents of a run work together | `protocol` |
| orchestrator, subagent | who coordinates; who is dispatched | `orchestrator`, `member` |
| autonomy level | what a run may decide without the person | `authority:` in the charter |
| escalation path | who a decision goes to when it exceeds that autonomy | |
| approval gate | a point only the person can pass | `pause` |
| quality gate | a check that must pass before the work moves on | |
| change-level check | proves one change, run by its author | |
| system-level check | proves the whole, run at integration | |
| integration | the members' work merged on the run's branch | |
| independent review | judged by an agent that did not build it, from a fresh context | `verifier`, `cold-read` |
| regression | what worked at the baseline and no longer does | |
| isolation | a worktree, port range, data copy and profile per member | |
| file ownership | who edits a file, and how an overlap is settled | `claim`, `agree` |
| progressive disclosure | a reference opened only when its situation arises | `references/` |
| context isolation | a clean window per agent: a brief in, a summary out | |
| handoff | work passed on with what the next agent needs to continue | `handoff` |
| resumability | a fresh session continues from the recorded state | `resume` |
| least privilege | only the access the task needs | |

A term missing here that two skills need is a new row, in the same change.

## Ok at merge

- Each behaviour the change touches is described in one section; other files only point at it.
- Every term used is in the table or plain English; no product word was replaced where an agent types or reads it.
- The text is no longer than what it replaces, unless it adds a behaviour.
