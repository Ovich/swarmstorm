# The mandate

**The plan's *Mandate* section is its charter**, asked, written and amended as the `orchestrate`
skill's `references/charter.md` says; its one line sits under the tracker:
`mandate: seats 4 · phases 3 · verify at the end · run through · opus · medium · tests at the plan end`.

**`phases:`, `seats:` and `verify:` first, before the cut**, each in its own message, never folded
into the approval of the defaults; their rules are `references/phases.md`.

**Draw the run first** (its phases, seats and what each waits on, through the `sketch` skill),
**then its numbered table**, the same in every question: each phase, the merged work it waits on,
its goal, who works in it (seats, validator, person), every seat's role and area. Only the word
*phase*, never wave, step or round. A `👤` step or an orchestrator step is a row of its own, named
as such. Then one field per message, each proposed from the work with its reason:

| Field | Asked as |
|---|---|
| `phases:` | the table: is the order right, a phase with no merge to wait on, one missing. A phase narrower than the seats is said, with the offer to merge or shrink it. An extra (a baseline, a cross-review, a gate) is offered with its cost, in only on a yes. |
| `authority:` | as the `orchestrate` skill's `references/authority.md` says; when the person will leave while it runs, the afk mandate too (its *Presence*). |
| `seats:` | how many work at once, from the estimate of the work (the `propose-run` skill): the widest phase's tasks. The person's number wins, the tasks re-cut to it. |
| `verify:` | `after each phase`, `at the end` or `off`. On, the plan runs the build-verify protocol, and **`loop:`** is asked with it: how many fix phases a verify may add beyond the plan's (`until ready · cap 3` recommended). |
| `shakedown:`, `simplify:`, `docs:` | as `references/charter.md` gives them; `shakedown:` asked with `verify:` and only when it is on; `simplify:` with `verify:`; `docs:` whatever the others are, `end` proposed when its trigger list matches the plan's slices. |

- **The verifier's source**, with `verify:` on: a project `verify-<app>-<focus>` skill that fits the
  plan's work, or an instructed verifier you define (what, how, which tools), proposed with why,
  also when a skill exists but misses what the plan changes; no is `verify: off`. A validator
  seat runs it alone in its own phases, scoped by you to what the phases before merged. What the
  person adds to watch goes into the *Mandate* in their words. Any other special seat (a reviewer
  of every merge) is asked the same way.

**`pace:`**

1. **run through** (recommended): at the plan's end, mark the pull request ready, merge once the check re-run here exits 0 (and the verification passes, where there is one), report.
2. **run through, the person merges**: push, mark ready, report. Never merge.
3. **stop at each phase**: close the phase, report, name what is next, wait.

Under any pace, a `👤` task stops before it starts, and a finding that changes the next phase is
an escalation, decided by the session under `presence: afk`.

**`model:`** **opus** (recommended).

**`effort:`** `low | medium | high | xhigh | max`: **low** (recommended), the design being the
plan's; medium when the tasks leave the worker much to shape and name. It travels with each
dispatch, as the `orchestrate` skill says.

**`tests:`** when the plan's tests get written; the testing prompt each answer puts in the brief
is the `orchestrate-plan` skill's `references/tests.md`.

1. **at the plan end** (recommended): tasks write no tests; a last phase, `· the tests`, one task per seat, writes them all. `$T aiview tracker check` refuses this answer until the tracker carries that phase.
2. **at the task end**: each task writes its own tests after its code.
3. **none**: no tests written in this plan.
