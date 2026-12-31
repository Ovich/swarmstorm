# Swarmstorm: product vision

_This document sets direction: who we serve, what we believe, what we will not do. How something is built is decided in its own plan. It changes when evidence changes it._

## Vision statement

**One person can hand real work to a team of coding agents and get back a result they are ready to accept.**

## Problem

Agents write code faster than a person can review it. Run several at once and three things go wrong:

- **They collide.** Each finishes its piece alone, and the pieces first meet in review.
- **They guess.** What was clear in the person's head becomes a screen they didn't want, or code that passes its tests and misses the point.
- **They vouch for themselves.** The agent that built a change says it works, and the person finds out whether it does.

The cost lands on the person. The bottleneck is no longer writing code: it is agreeing on what to build, and trusting what comes back.

## Target customers

| Segment | Who they are | What they hire Swarmstorm for |
|---|---|---|
| **Primary: the developer running agents** | Works on a real codebase, already pays for Claude Code, Codex or Cursor, and has more work than one agent session can carry | "When I have work that splits, let several agents do it, so that I get one result and not several to untangle." |
| **Secondary: the reviewer** | Answers for what gets merged: a lead, a maintainer, or the same developer an hour later | "When agents deliver, show me what was agreed and what was proven, so that I can decide quickly and stand behind it." |

**Agents are users too.** They drive the CLI and read its answers. An answer an agent misreads is a usability defect, exactly as a confusing screen is.

## Value proposition

For developers who run coding agents on real codebases, Swarmstorm is a set of skills and two local tools that turns those agents into a coordinated team. Unlike running agents side by side and reconciling their work afterwards, it settles shared work **before** the merge and has the result proven by an agent that didn't build it.

Three pillars carry it. A feature that strengthens none of them doesn't belong:

1. **Align before the build.** Interviews, prototypes and plans, so the person approves what will be built.
2. **Coordinate during the build.** One board, where agents settle shared files and merge one at a time.
3. **Prove after the build.** Verifiers that use the running product and report what fails.

## Product principles

1. **Generic by design.** Every capability must hold for any project: any stack, any size, any way of organising a repository. A request from one project is evidence of a need, never the specification of the answer.
2. **The person decides, the agents carry.** Goals, scope, approvals and spend belong to the person. Everything else should reach them already settled.
3. **State the truth, even when it is unflattering.** A lost agent reads lost, unmerged work reads unmerged. A board that looks healthy and isn't costs more than no board.
4. **Nobody grades their own work.** The builder of a change is never its judge.
5. **Survive the real world.** Machines restart, sessions end, networks drop. No work is lost, and a run can be taken up again.
6. **A guest on the machine.** No hooks, no changes to the person's settings, no telemetry, and nothing runs unless a skill is in use.
7. **Spend tokens like money, because they are.** An agent with nothing to do ends its turn. Context is loaded when a situation needs it.
8. **The smallest thing that meets the need.** An option is a cost to everyone who doesn't use it. When in doubt, leave it out and let demand ask again.

## Success metrics

**North Star: runs accepted without rework**, the share of runs whose result the person merges without sending it back or repairing it by hand.

| Input metric | The question it answers |
|---|---|
| Time to first accepted run | How soon does a new user get value? |
| Interventions per run | How often must the person step in for something the agents should have settled? |
| Findings after acceptance | What did the verifiers miss? |
| Runs recovered | When a run is interrupted, is it taken up again with nothing lost? |

**Guardrails:** tokens per accepted run, and no release that breaks an installed plugin.

**How we know.** Swarmstorm has no telemetry, so these are not measured across users, and no figure is claimed here. The signal is qualitative: feedback notes that people choose to report, GitHub issues, and our own runs. We say how strong the evidence is each time we decide on it.

## Scope

- **In scope:** one person, on their own machine, with their own subscription, in Claude Code, Codex or Cursor.
- **Harness parity is a goal, not a promise.** Where a harness can't do something, we say so.
- **The CLI is a contract.** Within a major version it only grows.

## Non-goals

- **Not a coding agent.** We coordinate the ones people already use.
- **Not a project management suite.** The board runs the work agents are doing now. It doesn't track a team's backlog.
- **Not a replacement for CI or code review.** We make what reaches them better.
- **Not a framework to build on.** It adapts to the repository, and never asks the repository to adapt to it.
- **Not maximum autonomy.** More agents, or longer without the person, is no measure of success.

## Roadmap

Outcomes, not features, and no dates. An item moves up when evidence does.

| Horizon | Outcome | Evidence today |
|---|---|---|
| **Now** | **A run can be trusted to report its own state and survive interruption.** | Field reports of runs lost at a restart, servers shown as up when they were gone, and removed worktrees reported as kept |
| **Next** | **It works on any repository without adapting the repository.** | Reports of friction with a second checkout, and with conventions kept in another file |
| **Next** | **Users know what each release changes for them.** | A contributor's request for release notes ([#3](https://github.com/Ovich/swarmstorm/issues/3)) |
| **Next** | **A plan's status is recorded once and can't disagree with itself.** | Our own runs ([#2](https://github.com/Ovich/swarmstorm/issues/2)) |
| **Later** | **A team shares its runs and decisions, not only one person's machine.** | An assumption: no user evidence yet, so discovery comes before any design |
