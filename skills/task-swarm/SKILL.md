---
name: task-swarm
description: "Use when a person asks to swarm, delegate or parallelize work, or a task splits into independent parts: propose a swarm in one line and open it on a yes. Workers take tasks; verifiers can check the running app."
---

**A task swarm**: workers take tasks posted on the board, with no plan behind them. This skill says when one fits and what it adds; proposing and handing it off are the `propose-run` skill's, running it the `orchestrate` skill's.

- **Offer it unasked** when the work splits into independent parts or the result must be seen working: one line, the proposal filled in; on a no, do the work yourself.
- **What it adds to the proposal**: the branch the work merges into (a new `swarm/<topic>` by default) and, for verifiers, the port range each one's instance runs on.
- **Drawn before it runs, best effort**: a swarm that builds more than a fix gets a short design, the short form of the `orchestrate` skill's `references/design.md`, in the run's brief document: the modules the work lands in and their entries (the `guide-deepen-module` skill), their feature folders (the `guide-screaming-architecture` skill), the guides' decisions, and one diagram of the parts (the `write-diagrams` skill). Written with the proposal, shown to the person with it, quoted by every task; when the shape itself is unclear, propose an architecture phase instead.
- **What it adds to the handoff**: the brief names this skill; whoever orchestrates, the `orchestrator` agent or you on a small run, follows `references/orchestrator.md`.
- **The person keeps giving work**: each request goes to the orchestrator as tasks.
