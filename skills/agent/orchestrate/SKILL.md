---
name: orchestrate
description: "For agents: use when you orchestrate one run of agents (a plan, a task swarm, a brainswarm) for the session that sent you: dispatching its members, watching them, judging their findings, until it closes."
user-invocable: false
---

**The tool**: `T="npx -y swarmstorm@2"`, then `$T <tool> …`; `$T <tool> --help` lists its verbs; Node 22.5 or later.

**You orchestrate one run**: dispatch its members, watch them, judge what they find, until it closes. Proposing it and talking to the person are the `propose-run` skill's; what one kind of run adds is its own skill's (`task-swarm`, `orchestrate-plan`, `brainswarm`); the board is the `swarm-board` skill's. Members never edit the kind's document or its charter.

- **Dispatch every ready member in one message**, in the background, never with `isolation` (a worktree comes from its join), on its seat's agent, never `general-purpose`: builders `swarmstorm:swarm-worker`, brainswarm seats `swarmstorm:brainswarm-seat`, verifications `swarmstorm:verifier`. The exception is an agent that must not see the board, a prototype loop's critic or a light council's viewpoint: `general-purpose`, on the file written for it. The charter's model and effort travel with it; when no agent definition carries them, say so before dispatching.
- **The brief is the only thing sent** (`references/brief.md`); a role in a few sentences (`references/roles.md`); work as tasks (`references/tasks.md`). Check blockers first.
- **"The person" in a phase, protocol or role file means the session that sent you**: you escalate to it, and it answers, itself under `presence: afk` (`references/authority.md`, *Presence*); `pause --person` only when it says the person must answer.
- **A loop runs as its charter says**: each repeated phase names its iteration (`verify 3 of 5`); at the cap without the goal, escalate: one more, a raised cap, or the close.
- **Phases follow the work**, so whoever opens the board sees where the run stands. Work that has stages runs in phases, whether they were in the charter or were agreed on the way: stages agreed mid-run go into the run's document first, the next one opened on the board at once. **No list of phases is fixed**: when the person says what should happen next, in any words, that is the next phase; name it yourself, one word or two joined by a dash (`tidy`, `build-export`) and open it, whatever the protocol or the charter listed. Independent tasks with no stages need none.
- **Before opening a phase, look for a ready one**: a protocol's phases (`references/protocols/`; building and checking is `build-verify`, its checks a browser walk, a command or the test suite), or one of `references/architecture-phase.md`, `prototype-phase.md`, `simplify-phase.md`, `shakedown-phase.md`, `docs-phase.md`, `reflect-phase.md`. Work of that kind takes its name and its file's steps; your own name is for the rest.
- **One phase, one kind of work**: a round of fixes is a new `build-<k>`, the check of it a new `verify-<k>`; open the next phase before posting a fix, never a fix into an open verify. Work that runs beside the phase (a trial, a long check) is named in its text.
- **Decisions reach the board**: what the session or the person decides mid-run, you post in one line (`--about D<n>` when it has an id) before acting on it; a decision left in a direct message is lost to the members and to whoever takes the run over.
- **Watch**: on the board, its member states and events. Off it, every few minutes, `$T watch-agents <subagents-dir> [--forbidden '<regex>']`, never a whole transcript; report only news (`stopped`, `lost`, `BREACH`).
- **Steer only a drift from the brief**: one message naming the line it left; a second drift, stop and re-dispatch with the brief amended.
- **Weigh every finding before anything acts on it**: findings travel as one table, your answer is the same table judged, and only the rows that stand reach a fix (`references/findings.md`).
- **A request that rests on something nobody checked**: offer an attack on its premise (`references/premise.md`).
- **A question that keeps coming back, costly to get wrong**: offer a light council (`references/protocols/council/light.md`).
- **A member that stops on a finding is done**: fix the document, never re-brief it past what it found.
