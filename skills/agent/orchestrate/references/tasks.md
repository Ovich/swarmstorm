# Tasks

**A task is the one unit of work an orchestrator gives a worker, whatever the kind**: a post to
one worker on the board, written when it is about to be done, never ahead. A plan names each
phase's goal and every seat's role and area; the phase's tasks are written at its open, from that
and from what the run left (its merges, the agreements and findings on the thread, the reports).

## The post

`$T swarm post --task --file <path> --as <group>/orchestrator`, one task per post, to one worker (the one
seat it mentions; `--after <seats>` implies `--task` and wakes it on those seats' merges or dones),
open until that seat's next `done` or a later task to it, its id the
run's next `T<n>`, in short headed parts (the `swarm-board` skill's thread):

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

- **An interface** is everything a caller must know: signatures, invariants, ordering, error
  modes. A task that creates or changes one carries it **as code, bodies never**: the exports
  with their types; a change shows before and after and every caller. An agreed `module`
  document (the `deepen-module` skill) is quoted word for word.
- **Files** are `interface` when another task imports or calls through them, `inside` when only
  this task reads them; a file two tasks of the phase both edit is named in both, and the two
  workers settle it on the board.
- **A task that outgrows a post** (a module's design, a migration, a screen's states) links a
  short document in aiview, kind `task`, in the plan's group when there is a plan; the post keeps
  its goal, files and done-when. The exception, never the habit.
- **A task that writes code, in a project with a product map**, names the
  `guide-screaming-architecture` skill's checker in its done-when.
- **A task that includes tests** says in its done-when that the test run has finished before the
  report or the merge lock.
- **Its tests are the narrowest covering the seat's change**, named as files or a filter, never
  the full suites; the full check is the orchestrator's, on the merged branch. Never a test for
  a workbench (the `create-workbench` skill).
- **The design is the plan's, or the run's design**: a decision the task needs that it does not carry
  goes to whoever holds that role in the charter's `authority:`, never taken in the task.

## Cutting a phase into tasks

- **Thin and vertical**, through every layer the change touches, each verifiable end to end when
  it lands; by layer only when one check holds every step, and the plan says so.
- **One task is one worker's context.** The riskiest unknown first.
- **The tasks of one phase never block each other**; work that must wait for merged work goes in
  a later phase.
- **Every merge leaves the branch green**: complete, or inert where it is not yet, and the task
  says what makes it inert.
- **A fix task names the findings it fixes** (`FIX F1 + F4`), from the judged table.
- **Width comes from independence, not from disjoint files.** Each worker has its own worktree;
  the board sees what each changes, flags an overlap once, one agreement settles it, and
  merge-lock rebases the merges one at a time. So two tasks may share a file. The real limits:
  work that must wait on another's merge (a later phase), the orchestrator's capacity to judge
  the returns, and churn on one hot file (more than two tasks on it: fold them).
- **Cut to the seats the person chose**; a split that is not natural (a task too small to be
  worth a member, or one waiting on another) is said in one line, with fewer seats offered.
  Then: more seats than the work cuts into naturally, split
  further (by part of the feature, by layer, code apart from its tests, a later phase's
  independent part brought forward) until each seat has a task in the phase; fewer, merge tasks.
  A split that makes two tasks share a file names both in their files and lets the workers settle
  it on the board.

| Thought | Reality |
|---|---|
| "Schema first, then the API, then the screens" | Nothing is verifiable until the last task. |
| "I'll write the tasks with the plan" | They go stale at the first merge; a phase's tasks are written at its open. |

## A report

The worker's report is one post to `@orchestrator`, given with its merge as the swarm-board skill's `references/worker.md` says: done or not, the commit when it merged, each
done-when with its evidence, what it shaped around the task and why, and anything the task did
not predict, a repository document the change left stale among them: named, never edited, never a stop. **Re-run the done-when on the merged branch** before the task counts as done.
