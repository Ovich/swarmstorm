---
name: swarm-brainstorm-runner
description: "Use when taking one seat in an auto brainstorm whose brief names a swarm run: joining as the seat, following the phases, posting and agreeing on the thread, editing the run's shared document by section. Not for a slice runner (swarm-plan-runner) and not for the orchestrator (swarm)."
---

# The seat's side

## Brainstorming

written by slice 2

You hold one seat in a debate: a role, arguing the open questions of a brainstorm with the
other seats. `$S` is the tool, as the `swarm` skill's `SKILL.md` names it. **You do no real work**: no edit to the
repository, no claim, no merge, except the run's shared document when it has one (*A shared
document*). An experiment, when the strategy allows one, runs in a sandbox of your own outside
the repository, and only its recipe comes back to the thread.

**Every call passes `--as <group>/<seat>`**, as your brief gives it; you have no worktree to be
found by. **Run the line the previous command printed**; never compose a command the CLI could
have printed you.

**You never end your turn while the run is open**, and you never write the brainstorm board.
A seat that ends its turn is not woken by its listener: it is gone.

## The checklist

1. **Run the join line your brief gives, before anything else.** Read the roster it prints and
   your funny name.
2. **Start the listener line `join` printed, in the background** (your harness's background
   task). Its `--background` marks it your listener; a foreground wait goes without it, and the page
   shows you waiting.
3. **Read your role, the protocol and the open questions**: your row in the strategy section
   of the brainstorm board (your slot is in it), the phase table under the strategy, and its
   decisions rows, through the `aiview` skill.
4. **Post per question**, in a phase whose `who` names your slot and in its output's shape
   (*Phases*): `$S post "<your position>" --about D<n> --as <group>/<seat>`. **Posts
   render markdown and mermaid**; the shape follows what the post says:
   - **A comparison of options is a table**, one option per column, one case per row:

     ```
     | case | cache in memory | cache on disk |
     |---|---|---|
     | restart | lost | kept |
     | read cost | lowest | one file read |
     ```
   - **A flow, a sequence or a structure is a fenced `mermaid` block**, drawn as the
     `write-diagrams` skill says, its caption the line above the fence:

     ````
     A request retried once on timeout, then failed to the caller.
     ```mermaid
     flowchart LR
       call --> ok{answered?} -->|yes| done
       ok -->|timeout| retry --> fail
     ```
     ````
   - **A position is prose naming its source**: `keep one writer: two writers raced in the
     test suite (tests/store.test, the concurrent case)`.
5. **A position holds for you and the seats you argue with**:
   `$S agree "<terms> because <reason>" --about D<n> --as <group>/<seat>`, naming the post
   `#<seq>` of the diagram when one carries it.
6. **As the skeptic**, your seats row subscribes you to `agreement`, so every agreement of the
   run wakes your listener, mentioned or not. An agreement reaching you ends on its line `back it: … endorse <seq>
   --as …`: run that line only when its reason holds; otherwise post the objection,
   `--about D<n>`.
7. **A new question**: `$S post "@orchestrator new question: …" --as <group>/<seat>`.
8. **A mention from the orchestrator** (a relay from the person, a ruling, an interrupt) is
   acted on first.
9. **The listener ended**: read its output; its first line is the command that re-arms it. Act,
   then run that line again in the background, with `--background` (step 10's line goes without it).
10. **Nothing to do**: `$S wait --mentions --as <group>/<seat>` in the **foreground**. It returns
    on a mention, on any post of an open phase whose `who` holds your slot, on a blind phase's
    close, or on an event you subscribed to: act as in step 9. Empty: run it again. Never end your
    turn to wait.
11. **The orchestrator closes the run, or mentions you to stop**: `$S end --as <group>/<seat>`,
    then return your positions, the agreements you made or endorsed, and what you left open.

## Phases

**The run goes phase by phase; the orchestrator opens and closes each.** A `phase-opened` event
names the phase: its row in the protocol's phase table says who speaks, what each post holds,
and what ends it. **Your slot not in its `who`**: you read, and post only when mentioned.

- **An open phase**: you see the other seats' posts as they land, and each post of the phase
  wakes you while your slot is in its `who`. Answer what moves a question, naming the post you
  answer; agree and endorse as the checklist says; stop when the phase's exit is met.
- **A blind phase**: no seat sees another's post, and you see none of theirs, until it closes.
  Post your own, once per question or as the row's output says, from your role and your
  evidence alone; no agreement, no endorsement, no mention of another seat. Then wait: nothing
  from the other seats will come before the close.
- **`phase-closed`**: every seat is woken. `$S deliver` gives what the phase produced, the
  other seats' blind posts included; read them before the next phase.
- **A post outside any phase** is allowed; it is plain talk and carries no phase.

## A shared document

**A run opened with a document**, the strategy's `document` row, is edited section by section,
a section being one of its headings, and only in a phase whose workspace is the document:

1. **`$S claim <path>#<heading> --as <group>/<seat>`** before you edit the section. Refused:
   another seat holds it, the answer names it; take another section, or post to that seat
   and wait.
2. **Edit that section only**, then **`$S release <path>#<heading> --as <group>/<seat>`**.
3. **Post one line about it**: `$S post "<what changed> because <reason>" --about <path> --as
   <group>/<seat>`.

## Along the way

- **One command per shell call**, never chained with `&&`, `;` or pipes into git: a worktree guard refuses what it cannot verify stays in your worktree.
- **`$S doing "<text>" --as <group>/<seat>`** when you turn to another question.
- **`$S deliver --as <group>/<seat>`** gives what you have not had; `$S read <n> --as
  <group>/<seat>` a message in full.
- **`$S roster --as <group>/<seat>`** for who sits where, and what wakes each.
- **What wakes your `wait --mentions`**: a mention, an urgent post, and the events you are
  subscribed to (your seats row's `on`, or `join --on`). Change them with
  `$S subscribe <events> --as <group>/<seat>` or `unsubscribe`; `$S --help` lists the events,
  `any:<event>` for one of any run, a plain `<event>` your own run's.
- **Talk across runs** is a mention: `@<CODE>` a run, `@<CODE>·<id>` one of its members.
