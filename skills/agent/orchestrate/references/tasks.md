# Tasks

**A task is the one unit of work an orchestrator gives a worker, in any kind of run**: one post to one worker, written when it is about to be done, never ahead (written with the plan, it is stale at the first merge). A phase's tasks are written at its open, from its goal, the seats' roles and areas, and what the run left (merges, the agreements and findings on the thread, reports).

## The post

`$T swarm post --task --file <path> --as <group>/orchestrator`: one task per post, to the one seat it mentions (`--after <seats>` implies `--task` and wakes it on those seats' merges or dones); open until that seat's next `done` or a later task to it; its id the run's next `T<n>`; in short headed parts:

```markdown
@w2 **T7 · the rewind route** (phase build 2; FIX F3 when it fixes findings)

**Goal**: the end-to-end behaviour, from the user's side, in one or two sentences.
**Builds on**: what is merged that this needs; the tasks of this phase it shares a file with.
**Contract**: the decisions it must hold, by id (`D3`); an interface it creates or changes, as code (below).
**Guides**: the *Guides* decisions of the plan or the run's design within this task's scope, quoted word for word; none, left out.
**Files**: `path` interface · `path` inside — every file it will edit; an interface file is said so in words.
**Done when**: a command that exits 0, or what is observed; the tests the mandate asks for, by case.
**Not this**: what a reader would assume is included and is not; the boundary it must not cross.
```

- **An interface** is all a caller must know: signatures, invariants, ordering, error modes. A task creating or changing one carries it **as code, bodies never**: the exports with their types; a change shows before, after and every caller. An agreed `module` document (the `deepen-module` skill) is quoted word for word.
- **Files** are `interface` when another task imports or calls through them, `inside` when only this task reads them. A file two tasks of the phase edit is named in both; the two workers settle it on the board.
- **A task that outgrows a post** (a module's design, a migration, a screen's states) links a short aiview document, kind `task`, in the plan's group when there is a plan; the post keeps its goal, files and done-when. The exception, never the habit.
- **Done when**: a task writing code, in a project with a product map, names the `guide-screaming-architecture` skill's checker; a task including tests says the test run has finished before the report or the merge lock.
- **What it may ask a worker to run**: *Verification scope*, below. Never a test for a workbench (the `create-workbench` skill).
- **A decision the task needs and does not carry** goes to whoever holds that role in the charter's `authority:`, never taken in the task: the design is the plan's, or the run's.

## Cutting a phase into tasks

- **Thin and vertical**: through every layer the change touches, each verifiable end to end when it lands (schema, then API, then screens leaves nothing verifiable until the last). By layer only when one check holds every step, and the plan says so.
- **One task is one worker's context**; the riskiest unknown first.
- **A phase's tasks never block each other**; work that must wait for merged work goes in a later phase.
- **Every merge leaves the branch green**: complete, or inert where it is not yet, the task saying what makes it inert.
- **A fix task names the findings it fixes** (`FIX F1 + F4`), from the judged table.
- **Width comes from independence, not from disjoint files**: each worker has its own worktree, the board flags an overlap once, one agreement settles it, and merge-lock rebases the merges one at a time; so two tasks may share a file, named in both tasks' files. The real limits: work that must wait on another's merge (a later phase), your capacity to judge the returns, and churn on one hot file (more than two tasks on it: fold them).
- **Cut to the seats the person chose**; a split that is not natural (a task too small to be worth a member, or one waiting on another) is said in one line, with fewer seats offered. More seats than the work cuts into naturally: split further (by part of the feature, by layer, code apart from its tests, a later phase's independent part brought forward) until each seat has a task in the phase. Fewer: merge tasks.

## Verification scope

- **Change-level checks belong to the task**: its done-when is the narrowest check that proves the seat's own change, tests named as files or a filter.
- **System-level checks run once, at integration**: the full suite, an end-to-end run, a benchmark or a comparison against a baseline is the orchestrator's, on the merged branch, once the phase's tasks are in. A regression found there is bisected across their merges. Only a task whose goal is the measure itself carries one, scoped to what it changes.
- **Exclusive runs are serialized**: a check that needs the machine to itself (a benchmark, a load test) starts on the orchestrator's go, never on an announcement; it grants one at a time, every other heavy run held until the holder posts the end.
- **A worker escalates before it runs**: a done-when asking for a system-level check or an exclusive run goes back to `@orchestrator` first, to narrow it, defer it to integration or grant the slot.

## A report

**One post to `@orchestrator`, with its merge**, as the `swarm-board` skill's `references/worker.md` says: done or not, the commit when it merged, each done-when with its evidence, what it shaped around the task and why, and what the task did not predict (a repository document the change left stale among them: named, never edited, never a stop). **Re-run the done-when on the merged branch** before the task counts as done.
