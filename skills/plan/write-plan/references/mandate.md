# The mandate

How the fields are asked, written and amended is the `orchestrate` skill's
`references/charter.md`. The charter section is the plan's *Mandate*; the one line sits under the tracker:
`mandate: seats 4 · phases 3 · verify at the end · run through · opus · medium · tests at the plan end`.

**`phases:`, `seats:` and `verify:` first, before the cut**, asked by the `write-plan` skill,
each in its own message, never folded into the approval of the defaults. The rules behind them
are the `write-plan` skill's `references/phases.md`.

**First draw the run** (a sketch of its phases, seats and what each waits on, through the `sketch` skill), **then its numbered table**, the same in every question that follows: each
phase, what merged work it waits on, its goal, who works in it (which seats, the validator, the
person), and every seat's role and area. Only the word *phase*: no wave, step or round. A `👤`
step or an orchestrator step stands as a row of its own, named as such. Then ask, one field per
message, each proposed from the work with its reason:

- **`phases:`** the table itself: is the ordering right, is any phase there without a merge to
  wait on, is any missing. A phase narrower than the seats is pointed out with the offer to
  merge or shrink it. An extra (a baseline, a cross-review, a gate) is offered with its cost and
  is in only on a yes.
- **`authority:`** as the `orchestrate` skill's `references/authority.md` asks it, its *Away* option
  included when the run will outlast the person's presence.
- **`seats:`** the number of seats working at once, sized from the estimate of the work (the
  `propose-run` skill): the widest phase's tasks; the person's number wins, the
  phases' tasks re-cut to it.
- **`verify:`** `after each phase`, `at the end`, or `off`; on, the plan runs the `orchestrate`
  skill's build-verify protocol, and **`loop:`** is asked with it: how many fix phases a verify may
  add beyond the plan's own (`until ready · cap 3` recommended). The verifier's source as the
  build-verify protocol says: a project `verify-<app>-<focus>` skill that fits the plan's work,
  or an instructed verifier you define for it (what, how, which tools), proposed with why,
  also when a skill exists but misses what the plan changes; no is `verify: off`. On, a validator seat runs it alone in its own phases, scoped by you to what the
  phases before merged. What the person adds to watch is written into the *Mandate* in their
  words. Any other special seat (a reviewer of every merge) is asked the same way.
- **`shakedown:`** `none`, `before-verify` or `first`: a shakedown phase before the verify, as the
  `orchestrate` skill's `references/shakedown-phase.md` says; asked with `verify:`, only when
  `verify:` is on, recommended as that file's *Propose it* says (`before-verify` for a walk through
  the running product); on, one verifier seat more, the shakedown's.
- **`simplify:`** `none`, `after-verify` or `end`: a simplify phase on the code the plan changed,
  as the `orchestrate` skill's `references/simplify-phase.md` says; asked with `verify:`. Chosen
  with `verify: off`, recommend a verify after it, with why: removal breaks callers no test
  reaches; the person decides.
- **`docs:`** `none`, `end` or `after-<phase>`: a docs phase on the documents the plan's change
  leaves stale, as the `orchestrate` skill's `references/docs-phase.md` says, whatever `verify:`
  and `simplify:` are; `end` proposed with the match as evidence when that file's *Proposing it*
  trigger list matches the plan's slices, `none` otherwise.

**`pace:`**

1. **run through** (recommended): at the plan's end, mark the pull request ready, merge once the check re-run here exits 0 (and the verification passes, where there is one), report.
2. **run through, the person merges**: push, mark ready, report. Never merge.
3. **stop at each phase**: close the phase, report, name what is next, wait.

Under any pace, a task marked `👤` stops before it starts, and a finding that changes the next
phase is an escalation, decided by the session under `away: session decides`.

**`model:`** **opus** (recommended).

**`effort:`** `low | medium | high | xhigh | max`: **low** (recommended): the design is the
plan's. Medium when the tasks leave the worker much to shape around them and name. How effort reaches a subagent: the `orchestrate` skill's *Dispatch*.

**`tests:`** when the tests the plan names get written. The testing prompt each answer puts in
the brief: the `orchestrate-plan` skill's `references/tests.md`.

1. **at the plan end** (recommended): tasks write no tests; a last phase, `· the tests`, one task per seat, writes them all. `$T aiview tracker check` refuses this answer until the tracker carries that phase.
2. **at the task end**: each task writes its own tests after its code.
3. **none**: no tests written in this plan.
