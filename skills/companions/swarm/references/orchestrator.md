# The orchestrator's side

You told the board the work, you watch the run, and you are the only one who interrupts.
`$S` is the tool, as `SKILL.md` names it; every verb here takes `--as <group>/orchestrator`
except `open`, `slice`, `close` and `status`.

## Open the run

1. **The seats file**, one entry per member the run will have.
   - **A plan**: every slice, with the aiview URL of its slice document as `link`:

     ```json
     [{ "id": "S1", "title": "<the slice's title>", "blockers": [], "link": "<slice document URL>" },
      { "id": "S2", "title": "<…>", "blockers": ["S1"], "link": "<…>" }]
     ```

   - **A brainstorm**: every seat, with its `role` and the brainstorm board's URL as `link`;
     the seat's row on that board is named in its brief:

     ```json
     [{ "id": "skeptic", "title": "<the seat's title>", "role": "<the role>", "slot": "skeptic", "link": "<brainstorm board URL>", "on": ["agreement"] },
      { "id": "builder", "title": "<…>", "role": "<…>", "slot": "voices", "link": "<…>" }]
     ```

     `slot`: the protocol's role slot the seat fills, as its strategy row names it; a phase's
     `--who` names slots, never seat ids.

   - **`on`**, on any row: the events that wake that member's `wait --mentions` besides
     mentions and urgent posts, as the strategy assigns them (the skeptic `agreement`).
     `any:<event>` for one of any run, a plain `<event>` your own run's; `$S --help` lists the events. A row without `on`
     gets its kind's defaults: none for a member; for you, `merged, ended, stale` on a plan,
     `agreement, endorsement, ended, stale` on a brainstorm. A member's `join --on` replaces
     its row's list; `subscribe` / `unsubscribe` change it later.

2. **From the repository's checkout:**
   `$S open --kind <plan|brainstorm> --group <slug> --title "<title>" --seats <file> --link <plan or board URL>`.
   A brainstorm adds `--protocol "<label>"`, the strategy's protocol (a preset's label, or
   `custom`), which the page shows beside the run's title, and `--document <path>` when the
   strategy opts into a shared document: the repository-relative file the seats edit, section
   by section. Without `--document`, a brainstorm run has no claims.
   `--plan <slug>` stays an alias of `--kind plan --group <slug>`, `--slices` of `--seats`. It
   prints the run id, then the run's aiview URL: give the URL to the person, who watches the
   run there.

## Dispatch

**The `orchestrate` skill dispatches.** For a kind without worktree, no `isolation`, and each
brief carries `--as <group>/<seat>` and the join line; a seat runs on the plugin's
`seat-runner` agent, as the `brainstorm` skill's `references/auto.md` says.

## Slice states

- **`$S slice <id> --run <run> --state running`** at its dispatch; `done` once its tick stands;
  `blocked` when it waits on a person.
- **A runner ends with its slice.** The next slice gets a fresh runner.
- **A slice or seat added mid-run**: `$S slice add <id> --run <run> --title "<title>"
  [--blockers a,b] [--link <url>] [--role <role>] [--on <events>]`. It lands after the last,
  `ready`; an id already in the run, an unknown blocker or a closed run is refused. Then
  dispatch it like the others.

## Watching the thread

- **Listen in the background from the open, to every event**: `$S wait --background --as <plan>/orchestrator`,
  without `--mentions`, started with the harness's background-task feature. A runner's `merged`
  and `end` mention nobody, and its report reaches you minutes after them. When it ends, read
  its output, act, and start again the command its first line names; empty, start it again.
  `close` makes it return.
- **A `merged` event is a slice to check**: re-run its check on the branch it merged into then,
  not when the runner's report arrives; the report adds what it found.
- **`$S deliver --as <plan>/orchestrator`** between other work: what was said since, mentions of
  you in full. With no background notification in the harness (`references/setup.md`), a
  foreground `$S wait --as <plan>/orchestrator --timeout <ms>` when nothing else is to do.
- **Answer what is asked of you**, on the thread. Two runners' agreement is theirs to make; an
  agreement that changes a decision the plan took is recorded in the plan.
- **A brainstorm's events**: an agreement and its endorsement, an escalation, a new question,
  handled as the `brainstorm` skill's `references/auto.md` says.
- **`$S roster`** shows each runner, its doing and its files; `(stale)` after ten minutes
  without a call to the board.

## Phases

**A brainstorm runs phase by phase, in its protocol's order**, one phase open at a time:

1. **`$S phase open <name> [--blind] --who <slot,slot> --as <group>/orchestrator`**: the row's
   name, `--blind` when its visibility is blind, `--who` its slots (each declared by a seat of
   the run). A second `phase open` while one is open is refused: close the first.
2. **Watch its exit**, the row's exit condition, on the thread. A blind phase's posts are
   hidden from the seats, not from you.
3. **`$S phase close --as <group>/orchestrator`** once the exit is met, or the phase's share of
   the budget is spent, whatever is still owed: a seat stale in a blind phase never holds the
   run. **Closing wakes every seat of the run**, so each reads what the phase produced and
   turns to the next. Then the next row's `phase open`.

A post made outside any phase is allowed and carries none.

## Interrupt

**News waits for a runner's long call to end.** When it cannot wait:

1. **`$S post --as <plan>/orchestrator "@<slice> <the message>"`**, so the thread has it.
2. **Stop the runner** (`TaskStop`), **then resume it with the same message** (`SendMessage`).
   It resumes with its context within seconds.

## A stale member

Read its subagent's digest first. Gone: **`$S slice <id> --run <run> --state done`** frees its
claims and the merge lock if it held it; set the slice back to `running` and dispatch a fresh
runner, which joins the same slice.

## Close

**`$S close --run <run>`** once every slice is done, or the brainstorm concluded; it archives
the run's posts.
