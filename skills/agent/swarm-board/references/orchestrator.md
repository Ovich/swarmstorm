# The orchestrator's side

You told the board the work, you watch the run, and you alone interrupt it. Every verb here takes `--as <group>/orchestrator` except `open`, `seat`, `close` and `status`.

## Open the run

1. **The seats file**, one row per seat for the whole run, its `role` and `link`; tasks are posts, never rows.
   - **A task swarm or a plan's run**: builders `w1` … `w<n>`, then verifiers `v1` … `v<m>`, role and area as `role`; on a plan, the plan's aiview URL as `link`.
   - **A brainstorm**: every seat, the brainstorm board's URL as `link`; the seat's row on that board is named in its brief.
   ```json
   [{ "id": "w1", "role": "builder · the api", "link": "<plan URL>" },
    { "id": "v1", "role": "verifier", "link": "<plan URL>" }]
   ```
2. **From the repository's checkout**: `$T swarm open --kind <plan|brainstorm|task> --group <slug> --title "<title>" --seats <file> --link <plan or board URL>`, with:
   - **`--authority <roles>`**, the roles the person handed you (the `orchestrate` skill's `references/authority.md`);
   - **`--onto <branch>` for a run that builds code**, the branch its work merges into and its worktrees start from; without it, the checkout's branch. `--plan <slug>` is an alias of `--kind plan --group <slug>`.
3. **Its answer ends on the line registering the run on the orchestrators board** (the `orchestrate` skill's `references/orchestrators-board.md`): run it with `--protocol <name>`, or `--protocol none` for a run with no phases on purpose. Give the run's aiview link it prints (`#board&repo=<project>&run=<id>`) to the session, for the person, and run its last line.
4. **You hold a link of your own**, like every member: started from the line `open` prints, and again whenever an answer opens on `YOUR link … is down` (after a context reset, or when you took the run over). Without it the board shows you as gone while you work; where no background task can stay up, carry on without one.
5. **You register nothing else for liveness**: `--stall-ms <ms>` sets how long a member's tokens may stay still before it reads `stopped`; default and floor 10 min.

## Dispatch

**The `orchestrate` skill dispatches.** For a kind without worktree, each brief carries `--as <group>/<seat>` and the join line.

## Seat states

- **A seat's state is derived from its member** (`ready`, `running`, `done`); you set none.
- **A worker stays for the whole run**; its own `end` is refused. One whose context runs long you end, `$T swarm end --seat <seat> --as <group>/orchestrator` (refused while its work is unmerged), and a fresh worker joins the same seat.
- **A seat added mid-run**: `$T swarm seat add <seat> --run <run> [--link <url>] [--role <role>]`, then dispatch it.

## Watching the thread

- **Listen in the background from the open**: `$T swarm wait --mentions --as <group>/orchestrator`. When it ends, read, act, and restart it at once; empty, restart it. The harness's task-end notice is the same event. **Block only on the board's verbs**: never a loop, poll or sleep of your own.
- **What wakes it**: a mention of you, `all-done`, `all-joined`, `stopped`, `lost`, `urgent`, and a `done` that is late, leaves one member owing, comes with no post since you last mentioned that member, or is from a member in the phase's `--watch <ids>` (to hear it at once). Every other `done` is only counted.
- **Read back only what you need**: `$T swarm phases`, `$T swarm thread` (`--with <seat>`, `--about <file|Dn>`), `$T swarm read <seq>`, `$T swarm roster`.
- **`stopped <group>`**: no member's tokens moved for the window. Read the board, then post the next task, open the next phase, or resume members (`SendMessage`). A member's card reads `stopped` on a hung command or a prompt it cannot answer.
- **`lost <member>`**: its link dropped while it owed the open phase (*A lost member*); dropped owing nothing, it reads `away`.
- **A merge report is a task to check**: on `@orchestrator merged <sha>: <report>`, re-run the done-when at that sha, not the branch's tip.
- **A merge that had to land past the lock** (its holder died mid-merge) is yours alone: `$T swarm merged <sha> --report - --unlocked "<why>" --as <plan>/orchestrator`.
- **No background notification in the harness** (`references/setup.md`): a foreground `$T swarm wait --mentions --as <plan>/orchestrator --timeout <ms>` between other work and when idle.
- **Answer what is asked of you on the thread.** Two workers' agreement is theirs; one changing a decision the plan took is recorded in the plan. A brainstorm's agreements, escalations and new questions go as its protocol says.
- **Phases**: `$T swarm phase <name> "<what it asks>" --as <group>/orchestrator` opens it at once, no one's approval needed; the current phase ends with it.
  - **Name it by its kind**, one word the same each time it recurs (`build`, `verify`, `simplify`, `reflect`, any word the work needs), anything after free (`verify-3`): the board counts a loop's passes by it.
  - **It wakes every member and heads all they read**; each runs `$T swarm done <name>` when its part is in, and `all-done` comes once all members still in the run are.
  - **`--for <seat>[,<seat>]`** whenever only some seats have a part: only they are woken and owe `done`. Without it every member owes one, and a seat kept for later work holds `all-done` for good.
  - **A message longer than one line goes in a file**, `--file <path>`: on Windows a newline ends the command line, and what follows it, `--as` included, is lost.
  - **`all-done` closes the phase's count**: a task posted after it is owed under a new phase, whose `all-done` counts it.
  - **When to open which**: the run's protocol (the `orchestrate` skill's protocols), the plan's phases (the `orchestrate-plan` skill), or the stages the run gained on the way (the `orchestrate` skill, *Phases follow the work*).

## Interrupt

- **To stop the whole run**: `$T swarm pause "<why>" --as <group>/orchestrator`; merge-lock is refused and only `urgent` wakes you. `$T swarm resume "<what changed, what to do>" --as <group>/orchestrator` hands you every held line.
- **`pause --person` only when the session that sent you says the person must answer**, never under `presence: afk`, where the session answers (the `orchestrate` skill's `references/authority.md`, *Presence*): `$T swarm pause --person "<what they decide>" --as <group>/orchestrator`; a protocol's human phase opens with it. Resume with the answer. One seat alone waiting on the person: a post to it says so.
- **Message a member directly whenever it is faster**, and post it on the board too: `$T swarm post --as <group>/orchestrator "@<seat> <the message>"`, then `SendMessage` with the same; not taken mid-call, stop it (`TaskStop`) and resume it with that message.

## A lost member

**Its state decides, never a guess.**

- **`stopped`**: alive and not moving; *Interrupt*.
- **`lost`**: `$T swarm end --seat <seat> --as <group>/orchestrator` frees its files and the merge lock. Its answer names a branch it kept with work not merged: that work is the fresh worker's starting point, so its brief names the branch and asks it to check the work against the task and finish it, never to redo it. The fresh worker's `join` answer names that branch and how to take the merge lock. Then dispatch the fresh worker into the seat and repost its open task.
- **`away`**: it handed back; post its next task, then resume it (`SendMessage`), never re-dispatch. With no resume in the harness, a fresh agent joins the same seat.

## Take a run back up

A machine restart, a crash, a session that took the run over or a run the board archived: the board, the plan and the worktrees are all there, the agents are not.

- **`$T swarm resume --as <group>/orchestrator`**, with no message, before anything else; `$T swarm status` names the open runs and their groups. **Do what its answer says, in its order**: it knows each seat's state, its open task and its work not merged, so nothing is posted again, rebuilt or redone from memory.
- **It takes up to a minute after a restart**, the time a live agent has to reconnect: let it end.
- **A pause stays** until you lift it with a message (*Interrupt*).

## Close

- **`$T swarm close --run <run>`** once the work is done (a task left to the person never holds it open) or the brainstorm concluded; do what its first answer names, then its `--confirm` call.
- **Close before ending your session** unless the run is still being worked. A run idle for a day is archived on its own; *Take a run back up* brings it back.
- **The worktrees `close` keeps**, named with why: merge or discard them, then `$T swarm worktree prune`.
