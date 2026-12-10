---
name: task-a-swarm
description: "Use when a person asks to swarm, delegate or parallelize work, or a task splits into independent parts: propose a swarm in one line and open it on a yes. Workers take tasks; verifiers can check the running app."
---

**The tool**: `T="npx -y swarmstorm@2"`, then `$T <tool> …`; `$T <tool> --help` lists its verbs; Node 22.5 or later.

**A task swarm**: workers take tasks posted on the board, with no plan behind them. This skill owns what a task swarm adds; the run's proposal, handoff, dispatch and findings are the `orchestrate` skill's, the board the `swarm-board` skill's.

## The session the person talks to

- **Offer it unasked** when the work splits into parts or must be seen working: one line, the proposal filled in; on a no, do the work yourself.
- **Propose the run as the `orchestrate` skill's *Propose the run* says**, adding: the workers (3 to start from) and each one's area; under build-verify, the verifiers, their focus and port ranges; each seat's model and effort (Opus; builders `low`, verifiers `medium`); the branch the work merges into, a new `swarm/<topic>` by default.
- **Once approved, hand the run to the `orchestrator` agent**, as the `orchestrate` skill's handoff says, and stay with the person. Orchestrate it yourself only when it is small (one or two workers) or the person wants to steer it closely.
- **The person keeps giving work**: pass each request to the orchestrator as tasks.

## The orchestrator

1. **The branch**: create it, push it, and leave it checked out nowhere; each worker's join makes its own worktree from it.
2. **Open**: a seats file, `w1` … `w<n>` role `worker`, under build-verify `v1` … `v<m>` role `verifier` with the area its focus; then `$T swarm open --kind task --group <topic> --title "<what it is for>" --seats <file> --onto <branch> --protocol <the charter's base, or none>`, start your link as it prints, and give the board's URL. Under a protocol, open its first phase before the first task.
3. **Dispatch every member at once**, no `isolation`, each brief written out with `<S>`, the full `$T swarm` command:
   - a worker on `swarmstorm:swarm-worker`: "You are worker `<wN>` of task swarm run `<run>` on `<repository>`. Your join makes your worktree from `<branch>` and prints its path; merge into `<branch>`. **Prepare**, in that worktree: `<command>`. Load the `swarm-board` skill and read its `references/worker.md`. Join now, verbatim: `<S> join --run <run> --seat <wN> --doing "joining" --as <topic>/<wN>`, then wait for your tasks."
   - a verifier on `swarmstorm:verifier`: the same join, plus its focus, its ports, its source (a `verify-<app>-<focus>` skill, or the steps each verify phase gives), and "one instance only" when that holds.
   - a prototyper or an architect, when the charter gives that phase to a seat: `swarmstorm:prototyper` or `swarmstorm:architect`, the same join, "the phase's message gives your scope".
4. **Give work**: one post per task, to one worker, `$T swarm post "@w2 <task>" --as <topic>/orchestrator`, saying what to do, the context it lacks (files, decisions taken, what not to touch) and **done when** (a command that exits 0, or what is observed). Two tasks on one file are one task.
5. **A report**: acknowledge it at once (`@wN received`, or what to fix), re-run its done-when on the merged branch, weigh its findings as the `orchestrate` skill says, and tell the session in a few lines what landed.
6. **Phases**: build-verify, a prototype phase and an architecture phase run as their files in the `orchestrate` skill's references say; build 1 holds the work asked, every later build the judged rows that stand.
7. **Close** when told, or propose it once every worker waits with nothing left: `$T swarm close --run <run>`, then the summary (each task's result, the branch and its commits) and the choice that is the person's, a pull request or a merge. Never delete a branch.
