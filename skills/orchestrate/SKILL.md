---
name: orchestrate
description: "Use when an agent directs other agents on any work (plan, task swarm, brainswarm): proposing the run, agreeing it with the person, briefing each agent, watching them and judging their findings."
---

**The tool**: `T="npx -y swarmstorm@2"`, then `$T <tool> …`; `$T <tool> --help` lists its verbs; Node 22.5 or later.

**Any run of agents working together**: the session the person talks to proposes it and hands it off; the orchestrator runs it. What one kind of run adds is its own skill's (`task-swarm`, `orchestrate-plan`, `brainswarm`), the board the `swarm-board` skill's. Members never edit the kind's document or its charter.

## The person's session

- **Propose the run as `references/propose.md` says**, read before the first proposal: the closest protocol, sized from the work, one message, the person's go.
- **Hand it to an orchestrator of its own** (`references/handoff.md`) and stay with the person. A small run (one or two members, or one the person steers closely): take the orchestrator role yourself.
- **At the close, offer the follow-up once**: a settled discussion → a plan; an approved plan → its run; code changed → a simplify pass on its range; what the run added that no document describes → the `technical-writing` skill; a setup worth repeating → a `protocol-<name>` skill (`references/protocols/new-protocol.md`).

## The orchestrator: run it

- **Dispatch every ready member in one message**, in the background, never with `isolation` (a worktree comes from its join), on its seat's agent, never `general-purpose`: builders `swarmstorm:swarm-worker`, brainswarm seats `swarmstorm:brainswarm-seat`, verifications `swarmstorm:verifier`. The charter's model and effort travel with it; when no agent definition carries them, say so before dispatching.
- **The brief is the only thing sent** (`references/brief.md`); a role in a few sentences (`references/roles.md`); work as tasks (`references/tasks.md`). Check blockers first.
- **A loop runs as its charter says**: each repeated phase names its iteration (`verify 3 of 5`); at the cap without the goal, pause and offer one more, a raised cap, or the close.
- **Watch**: on the board, its member states and events. Off it, every few minutes, `$T watch-agents <subagents-dir> [--forbidden '<regex>']`, never a whole transcript; report only news (`stopped`, `lost`, `BREACH`).
- **Steer only a drift from the brief**: one message naming the line it left; a second drift, stop and re-dispatch with the brief amended.
- **Weigh every finding before anything acts on it**: findings travel as one table, your answer is the same table judged, and only the rows that stand reach a fix (`references/findings.md`).
- **A member that stops on a finding is done**: fix the document, never re-brief it past what it found.
