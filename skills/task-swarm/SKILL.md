---
name: task-swarm
description: "Use when a person asks to swarm, delegate or parallelize work, or a task splits into independent parts: propose a swarm in one line and open it on a yes. Workers take tasks; verifiers can check the running app."
---

**A task swarm**: workers take tasks posted on the board, with no plan behind them. This skill decides whether to swarm and how the swarm is built; running a run is the `orchestrate` skill's, the board the `swarm-board` skill's, and what a task swarm's orchestrator does is `references/orchestrator.md`.

## Setting it up

- **Offer it unasked** when the work splits into parts or must be seen working: one line, the proposal filled in; on a no, do the work yourself.
- **Propose the run as the `orchestrate` skill's *Propose the run* says**, adding: the protocol (build-verify when the result must be seen working, none for workers on call); the workers (3 to start from) and each one's area; under build-verify, the verifiers, their focus and port ranges; each seat's model and effort (Opus; builders `low`, verifiers `medium`); the branch the work merges into, a new `swarm/<topic>` by default.
- **Once approved, hand the run to the `orchestrator` agent**, as the `orchestrate` skill's handoff says, its brief naming this skill, and stay with the person.
- **A small run** (one or two workers, or one the person wants to steer closely): take the orchestrator role yourself, following the `orchestrate` skill and this skill's `references/orchestrator.md`.
- **The person keeps giving work**: pass each request to the orchestrator as tasks.
