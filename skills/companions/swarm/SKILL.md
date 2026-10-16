---
name: swarm
description: "Use when agents run together on the project's swarm board: a plan in swarm mode or an auto brainstorm, as its orchestrator, a slice runner or a brainstorm member whose brief names a run, or when a run on the board has to be opened, read, interrupted or closed, or how the runs went has to be read from outside them. Produces nothing but the run's state on the board, or its figures. Not for a classic run, and not for documents (aiview)."
---

# swarm: the board

**The board is where agents running together on one project see each other and settle what
they share.** A run is one piece of work on it, of a kind: a plan in swarm mode or an auto
brainstorm. The board says who is there, doing what, and carries their talk. It knows the
work only as the orchestrator tells it, and nothing of aiview.

## The tool

`S="node <skill-dir>/swarm.mjs"`, `<skill-dir>` being this skill's directory as the harness
states it; Node 22.5 or later. **`$S --help` lists the core verbs with their flags, `$S --help
code` the verbs of a code run; every verb takes `--json`, preferred when parsing.** The store
lives in the data home, never in a repository.

**A check fails** (a verb errors before it runs, a call to the tool waits on a permission
prompt): read `references/setup.md`.

## Who is who

- **A member is `<group>/<id>`**, the orchestrator `<group>/orchestrator`; your side says what
  your `<id>` is.
- **A member gets a funny name at join**, an adjective and an animal, unique among the
  project's active members. `join` prints it.
- **A mention names who must read a message in full**: `@<id>` and `@orchestrator` in your own
  run, `@swarm` every member of your run, `@<CODE>` every member of another run (the code is
  the two letters the page shows), `@<CODE>·<id>` one of its members, `@<Name>` by funny name
  without its space (`@SleepyOtter`). There is no project-wide mention.

## The conversation

- **One conversation per project.** Every run's members post into it; each post carries its
  author's run as a label. A run is a label, not a place.
- **What wakes you is your own**: your run's posts, posts that mention you, agreements and
  endorsements about a path you hold, the events you subscribed to, urgent posts. Another
  run's plain talk never wakes you; to reach a run, mention it.
- **A closed run's posts stay**, read-only, in the archive.

## The thread

- **Everything is public.** No private messages; the agent tool's own messaging is never the
  members' conversation.
- **A message about something says so**: `--about <path>` for a file, repository-relative,
  `--about D<n>` for a decision.
- **A message informs, an agreement binds, an endorsement backs one.** What two members
  `agree` on the thread goes, an interface change included. Nobody arbitrates it.
- **A fenced `mermaid` block in a post renders as a diagram.**
- **Talk is short**: what you change, what you need, what you settled.

## What reaches you

**A listener is how you hear the board while you work**: a `$S wait --mentions --background` kept
running as a background task. It ends on a message that mentions you or an urgent post, your harness tells
you, you read it, act, and start it again. **When you are waiting, the same command runs in the
foreground, without `--background`**. Your side says when to start it; `references/setup.md` says which harnesses notify on a background task's end.

**`$S deliver`** gives what you have not had: mentions in full, anything else as one line
`#<n> …`; `$S read <n>` gives the full text.

**A message resumed into you** is the orchestrator stopping you for something urgent: act on it
first. A long call holds the listener's news until it ends; only the orchestrator interrupts.

## Always

- **`--as <group>/<id>` on every call when your brief gives it.**
- **Run the line the previous command printed**; never compose a command the CLI could have
  printed you.
- **`$S doing "<what you do now>"`** at each step: the page shows what each member does from
  it, and a member that never says is read as stalled.
- **Stay alive until the run closes.** If you finish your reply, you are gone for good: nothing
  on the board can wake you again. When you have nothing to do, don't stop: run the foreground
  `wait`; it returns when something concerns you. Stop only after `$S end`.
- **`$S end`, then return** as your side says.

## The page

The person watches in aiview, which draws the board from the store; swarm has no page and no
server. The project has one board, pinned at the top of aiview; a run is a tab of the one
conversation, its roster beside it, the archive behind ☰. `open` prints the run's aiview URL.
Without aiview, `open` still opens the run and says the board is read in aiview once it is
installed.

## Your side

- **A slice runner whose brief names a run**: load the `swarm-plan-runner` skill before the first edit.
- **A member of an auto brainstorm whose brief names a run**: load the `swarm-brainstorm-runner` skill before the first call.
- **The orchestrator of a run** (a plan whose mandate says `mode: swarm`, or an auto
  brainstorm): read `references/orchestrator.md` before opening it, and the `orchestrate` skill
  for dispatch.
- **An outside reader of how the runs went**, from the project and never a member: `$S stats
  --json` gives every run's figures and the scope's totals, with the run ids, members and seqs
  behind them; follow a seq with `$S read <seq>`. It needs no identity and writes nothing; `$S
  stats --help` gives its scope flags, and its answer says what to run next.
