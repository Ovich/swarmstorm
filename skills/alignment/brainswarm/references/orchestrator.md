# The brainswarm's orchestrator

**The tool**: `T="npx -y swarmstorm@2"`; Node 22.5 or later.

What a brainswarm's orchestrator does, beside the `orchestrate` skill. You alone write the run's documents; seats know you and each other, never the person, and ask `@orchestrator`.

## Open and dispatch

- **Open** as the `swarm-board` skill's orchestrator side says, `--protocol <name>`, group the topic, one seat per strategy row, each seat's `link` the dossier; the record created before the dispatch.
- **A recording** starts before the joins, on the run's own tab (`/board#run=<run>`), its first frame checked.
- **Every seat at once on `swarmstorm:brainswarm-seat`**, at its row's effort, web or MCP tools only when its evidence lists them, with this brief:

```markdown
Take seat `<seat id>` in run `<run id>`, protocol `<protocol>` of the `orchestrate` skill<, its file `<the project protocol's SKILL.md, absolute path>`>, with the `swarm-board` skill, brainswarm-seat side. `$T swarm` = `<the swarm tool's command>`.

**Join**: `<the exact join command, --as included>`. **You**: `--as <group>/<seat id>` on every call.

**Your role**: <the role prompt, in full>. **The questions**: <in full>. **The criteria**: <the strategy's>.

**Evidence**: <this seat's>. **Dossier**: `<path>`, sections <the ones this seat reads>. **Record**: `<path>`, read at the start of every phase.

**Your parts**: <per phase, what its message asks of you; a phase that asks nothing: `done` at once>. **The phases** (when the run's depart from the example's): <the strategy's phase table>.

**The thread**: every post reaches every seat. Before a post that decides or adds, read every post your wakes brought and open on what you take from whom (#seq) and what you set aside, with why. Answer a point that touches your work. End a hand-off by mentioning whoever acts next; a point for everyone mentions `@swarm`. Before long work, `$T swarm doing "<what>"`.

**Posts**: write each to `<folder>/<seat>-<n>.md`, then `$T swarm post --file <that path> --as <group>/<seat id>`; those are the only files you write. A post failing twice goes to `@orchestrator` at once.

End your turn only when you owe nothing (the phase done): the orchestrator resumes you by message; when the board says the run is closed, run the end command it gives and return a short summary.
```

## During the run

- **Open every phase** with `phase`, its message saying each seat's part; the next one the moment `all-done` arrives or its budget share is spent: the phase first, then the record while the seats work. Notes for a phase go in its message. Fix tooling only between phases.
- **Listen in the background until the close**: `wait --mentions` as `phase` prints, or `wait` alone when the protocol has you steer every post.
- **A seat silent past its share, or `done` before its part**, is mentioned with what it owes.
- **Write each phase into the record as it closes**: each post in thread order under `### <Seat>`, minus mentions, `#seq`, `done` and hand-off lines, headings demoted to bold; yours under `### Orchestrator`; a reopened phase is a new section.
- **A seat may propose going back** (`@orchestrator back <phase>: <reason>`): reopen with `phase <name> "again: <reason>"`, or decline on the thread with why. A move the phase does not allow is answered with the phase's rule.
- **Every ruling ranks**: the evidence, then the person's preferences, then the protocol, then a seat's taste; each choice the authority leaves you is posted with its reason and written in the record.
- **The person interrupts through the session**: relay, `pause` then `resume` with what changed, stop, or a changed criterion.
- **`close` once the last phase is done**, the record ending on what the run produced; the summary to the session.
