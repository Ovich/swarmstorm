# Protocol: build-verify

Builders change the code, verifiers judge the merged result in the running product, and you turn
the judged findings into the next build, until the loop's goal is met. Out: the merged branch, and
the last judged findings table with the goal's state.

**Runs on** a task swarm (the `task-swarm` skill, the default): `$T swarm open --kind task --protocol build-verify`;
and on a plan with `verify:` on, opened as the `orchestrate-plan` skill says, with `--protocol build-verify`.

## Seats

| Seat | Who | build | verify |
|---|---|---|---|
| `w1` … `w<n>` | builders, `swarm-worker`, each in its own worktree | the task posted to it, merged onto the run's branch | on call, owing nothing |
| `v1` … `v<m>` | verifiers, `verifier`, only their check (`swarm checkout <sha>`) | on call, owing nothing | the steps its message gives, on **its own instance** (its port range, data copy and browser profile, the swarm-board skill's `references/machine.md`), started on the merged sha, stopped by its PID before it posts (the shakedown's seat keeps its up until the close, `references/shakedown-phase.md`); one findings table |

**One instance only** (the product cannot run twice): steps still disjoint; open the walks one at
a time, `phase verify --for <vN>`.

**A verifier's source**, per verifier in the charter with its focus: a `verify-<app>-<focus>` skill
from the project's local skills, or `instructed`.

- **Instructed**: you define it for the job: what it judges, how, through which tools (a browser
  walk, the CLI on a scratch home, the test suite, a replay of real data, a load run), what is a
  blocker. Propose it to the person in a few lines, with why it fits this work.
- **A project skill that misses the job** (another focus, another surface, steps that miss what
  changed): propose an instructed verifier instead, saying what the skill misses; the person chooses.
- **A focus that recurs**: the `verification-skill-create` skill runs before the run opens.

## Charter fields

| Field | Content | Recommended |
|---|---|---|
| builders | how many, each one's area | as the `propose-run` skill sizes them, usually 3 to 6 |
| verifiers | per verifier: id, focus, source (`verify-<app>-<focus>` or `instructed`), port range | one per ~15 min of steps, 2 once a verify has more than 6; the project's verify skill when it has one |
| one instance only | the product cannot run twice on the machine | `no` |
| verify after | `each build` or `the end` | `each build` |
| stop rule | a verifier stops at the first blocker and posts, or walks the whole scope | stop at the first blocker |
| branch | where the builders merge | `swarm/<topic>` off the current branch |

## The loop

**Cycle**: build → verify. **Goal** (recommended): the judged verdict `ready`, no blocker or major
standing. **Cap**: 5 iterations.

## Phases

**Each phase is opened `--for` the seats with a part in it**; the others are on call, not woken, and owe no `done`.

| Phase | Builders | Verifiers | You, after |
|---|---|---|---|
| **build `<k>`** | each its task: change, test, merge onto the branch, report to `@orchestrator`, `done build` | on call | re-run each task's done-when on the merged branch; `all-done` then open verify |
| **verify `<k>`** | on call: answer a verifier's question on the thread, change nothing | each its own steps on its own instance, one findings table to `@orchestrator`, `done verify` | the judged table (below), then the goal's state, then build `<k+1>` or the close |

- **Build 1 is the work asked**; every later build is the judged table's rows that stand.
- **A shakedown** (charter `shakedown:`) runs between a build and its verify: `references/shakedown-phase.md`.
- **A verifier stopped by a blocker posts its partial table at once**; you may open a short build
  for that row alone, then a verify that resumes the walk.
- **A builder never runs the product the verifiers walk.** A done-when that must see its change
  running (a screen at a width) runs a private preview of its own build on a spare port its task
  names, stopped right after; anything else asks a verifier on the thread.
- **A verify walks a copy of the person's data**, never the live one: the product on the
  verifier's port reads a copy (for aiview and swarm, a `SWARMSTORM_HOME` copied into a temp
  folder), so a write a walk triggers never lands on what the person uses.

## A round of fixes

- **Grouped by cause, not by row**: findings sharing a cause are one task, fixed at the cause.
- **A failing test first**, where the fault can be tested; the fix is what it takes to pass it, nothing beside it.
- **A fix runs its own tests, the round runs the rest once**: each builder runs the tests of what it touched; once the
  round's fixes are in, the full check (suite, end-to-end, gates, the regressions so far) runs one time over them all, before the verify.
- **A fix that breaks something else is reverted**, then thought again; never patched on top.
- **What passed once is walked again**: the verify after a round takes the rows that round closed, and what its fixes touched.
- **The count goes on the board each round**, in the judged table's post: `round 2: 21 → 6 majors, 0 regressions`. Not falling, it is circling (`references/reflect-phase.md`).

## Your duties

- **Tasks** as the `orchestrate` skill's `references/tasks.md` says, one per builder per post,
  posted once the builders have joined.
- **The verify message scopes the pass in numbered steps**: the branch and its sha, what build
  `<k>` merged, the journeys or calls to walk, what to compare, what to report, the last judged
  table's rows to look at again, and the accepted prototype's link for every screen in scope. An
  `instructed` verifier gets every step; a skill's verifier, the scope and the inputs that differ
  from its defaults.
- **One verify message per verifier**, steps disjoint, split by estimated minutes, not by count,
  its port range named; open the phase with `phase verify-<k> … --for v1,v2,… --watch v1,v2,…`, so each table wakes you and no builder holds its end.
- **A verifier `stopped` or `lost`**: its unwalked steps to another verifier, or a fresh one
  dispatched into its seat; judge the tables in hand, the phase does not wait on it.
- **The judged table**: the verifiers' tables merged into one, judged as the `orchestrate` skill's
  `references/findings.md` says, ending on the goal's state, posted before any build opens.
- **From the third judged table on**, the same kinds of fault coming back: a reflect phase, not
  one more build (`references/reflect-phase.md`).

## Phase messages

| phase | text |
|---|---|
| build | `build <k> of <cap>: <the tasks' ids and owners>. Builders: your task is posted to you; merge, report @orchestrator, then done build.`, opened `--for` the builders with a task |
| verify | `verify <k> of <cap> on <branch> @ <sha>. Each verifier: your steps are posted to you; start your own instance on your ports, locked first, stop it before you post. Builders: on call, change nothing. Every verifier: one findings table to @orchestrator, ids prefixed by your seat and kept from the last table, then done verify.` |
