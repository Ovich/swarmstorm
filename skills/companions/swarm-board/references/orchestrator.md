# The orchestrator's side

You told the board the work, you watch the run, and you are the only one who interrupts.
`$T swarm` is the tool, as `SKILL.md` names it; every verb here takes `--as <group>/orchestrator`
except `open`, `seat`, `close` and `status`.

## Open the run

1. **The seats file**, one entry per member the run will have.
   - **A task swarm or a plan's run**: one row per seat for the whole run, the builders `w1` …
     `w<n>` and the verifiers `v1` … `v<m>`, each with its role and area as `role`; on a plan, the
     plan's aiview URL as `link`. Tasks are posts, never rows:

     ```json
     [{ "id": "w1", "role": "builder · the api", "link": "<plan URL>" },
      { "id": "v1", "role": "verifier", "link": "<plan URL>" }]
     ```

   - **A brainstorm**: every seat, with its `role` and the brainstorm board's URL as `link`;
     the seat's row on that board is named in its brief:

     ```json
     [{ "id": "skeptic", "role": "<the role>", "link": "<brainstorm board URL>" },
      { "id": "builder", "role": "<…>", "link": "<…>" }]
     ```


2. **From the repository's checkout:**
   `$T swarm open --kind <plan|brainstorm|task> --group <slug> --title "<title>" --seats <file> --link <plan or board URL>`,
   with `--authority <roles>` naming the roles the person handed you (the `orchestrate` skill's
   `references/authority.md`); every open's answer ends on the line registering your run on the
   project's permanent orchestrators board (its `references/orchestrators-board.md`): run it,
   with `--protocol <name>` when the run runs one (build-verify, debate, …; the tab shows it), or
   `--protocol none` for a run with no phases on purpose. A run that builds code (plan, task)
   takes `--onto <branch>`, the branch its work merges into: each member's join makes its
   worktree from it, under the repository's git dir (`swarm/worktrees/<run>/<seat>`, the only folder the board ever removes from), never in its tree, and the cleanup checks a
   worktree's branch is merged into it. Without `--onto`, the checkout's branch at the open.
   `--plan <slug>` stays an alias of `--kind plan --group <slug>`. It
   prints the run id, the link to this run's tab on the project's board in aiview
   (`#board&repo=<project>&run=<id>`; without `&run=`, the project's board), then the line that starts your link. `open`'s last line is the next
   step: the first phase, or why there is none. Give the link to the person, who
   watches the run there, and run the line as it says.
3. **You register nothing for liveness.** Each member's link finds its transcript in the
   session and reports its activity; the board derives each member's state from it (`SKILL.md`
   names them). `--stall-ms <ms>` sets the run's window: a member whose tokens did not move this long reads `stopped`, and when
   none of them moved you are told `stopped`; default and floor 10 min.

## Dispatch

**The `orchestrate` skill dispatches.** Never with `isolation`: a code run's member gets its
worktree from its join. For a kind without worktree, each
brief carries `--as <group>/<seat>` and the join line, whose answer tells the seat how it
waits: in the foreground; a seat runs on the plugin's
`brainswarm-seat` agent, as the `brainswarm` skill says.

## Seat states

- **A seat's state is derived from its member** (`ready`, `running`, `done`); you set none.
  One seat waiting on the person is told so by a post; the seat leaves the run by `end --seat <seat>`.
- **A worker stays for the whole run**, task after task; a member never ends itself while the
  run is open (its own `end` is refused). One whose context runs long is ended by you,
  `$T swarm end --seat <seat> --as <group>/orchestrator` (it refuses while that seat's work is not
  merged), and a fresh worker joins the same seat.
- **A seat added mid-run**: `$T swarm seat add <seat> --run <run> [--link <url>]
  [--role <role>]`. It lands after the last, `ready`; an id already in the run or
  a closed run is refused. Then dispatch it like the others.

## Watching the thread

- **Listen in the background from the open**: `$T swarm wait --mentions --as <group>/orchestrator`,
  started with the harness's background-task feature; you are not a subagent, its end reaches
  you. The answers of `phase` and of your `wait` print this step: read them. The harness's
  task-end notice repeats the wait's answer: one event, already delivered, its last line says so. **These wake it**:
  every mention of you, `all-done`, `all-joined`, `stopped`, `lost`, `urgent`, and a member's `done` in five cases,
  its case named in the body: the member is in the phase's `--watch`, it is done without a post
  since you last mentioned it in the phase, it leaves one member owing (the straggler), or it is
  done for a phase that is not current (`late done`). Nothing else reaches you: any other
  `done` is counted, and `all-done` tells you once every member is in. **What members said to
  each other you read back when you need it**, never whole: `$T swarm phases`, `$T swarm thread` (the current
  phase's last posts, filtered by `--with <seat>` or `--about <file|Dn>`, paged), `$T swarm read <seq>`.
  To hear a member's `done` the moment it lands (one others wait on, work you judge early), open
  the phase with `--watch <ids>`. When it ends, read its output, act, and start it again at once, in the
  background. **Block only on the board's verbs**: never a foreground loop, a poll or a sleep of
  your own, which the board cannot end and which leaves you deaf. Empty, start it again. `close`
  makes it return.
- **Two events reach you alone**; no member is woken by them, and neither fires while the run is
  paused. Each ends on the step it asks for.
  - **`stopped <group>`**: no member's tokens moved for the run's window (default 10 min); once,
    again only after one moved. The swarm waits on you, or every member is stuck: read the board,
    then post the next task, open the next phase, or resume the members by message (`SendMessage`).
    A member's own card reads `stopped` the same way, its link up and its tokens still: a long call
    with no line written (a hung command, a prompt it cannot answer) reads so too.
  - **`lost <member>`**: its link dropped while it owed the open phase; once. Owing is judged at the
    drop: a member whose link drops owing nothing reads `away` and stays away, whatever phase you
    open after, until its link is back. It is not running: dispatch a fresh agent into its seat, or
    close the seat (*A lost member*).
- **A merge report is a task to check**: the worker's `@orchestrator merged <sha>: <report>`,
  posted by `merged --report`, is the one wake of a merge; the `merged` event itself no longer
  reaches you. Re-run the done-when at the sha it names, not at
  the branch's tip by then; the report adds what it found.
- **A merge past the lock is yours alone**: `merged` refuses a member that holds no merge lock;
  when a merge had to land without it (the holder died mid-merge), record it with
  `$T swarm merged <sha> --report - --unlocked "<why>" --as <plan>/orchestrator`, the why posted in the run.
- **With no background notification in the harness** (`references/setup.md`), a foreground
  `$T swarm wait --mentions --as <plan>/orchestrator --timeout <ms>` between other work, and when nothing else is to do.
- **Answer what is asked of you**, on the thread. Two workers' agreement is theirs to make; an
  agreement that changes a decision the plan took is recorded in the plan.
- **A brainstorm's events**: an agreement and its endorsement, an escalation, a new question,
  handled as the `brainswarm` skill's protocol says.
- **Phases**: `$T swarm phase <name> "<what it asks>" --as <group>/orchestrator` opens phase
  `<name>` in two steps, as `close`: its first answer asks you to confirm, the opt-in phases weighed
  first; read it, then run the confirming call it prints. The current phase ends with it. **A name opens on its kind**, one word, the same every time
  the phase recurs (`build`, `verify`, `simplify`, `reflect`, or any word a request needs), anything
  after it free (`verify-3`, `build-desk`): the board counts a loop's passes by it. A separator on the thread that wakes every member
  of the run, and the run's current phase, the first line of everything a member reads from
  then on. A member runs `$T swarm done <name>` when its part is in, which tells you; when every member
  is done, the board tells you once, `all-done`. Each answer prints the step to run next. Phases
  belong to every kind of run: when to open which is the run's protocol (the `orchestrate` skill's
  protocols), and, for a plan, the phases it names (the `orchestrate-plan` skill). Only members
  still in the run count toward `all-done`. **`--for <seat>[,<seat>]`** when only some seats have
  a part: only they are woken and owe `done`, and `all-done` counts them alone; the others read
  the phase as their first line the next time they read. A seat with nothing to do is never woken
  for it: each wake costs its tokens. **A message longer than one line goes in a file**,
  `--file <path>`: on Windows a newline ends the command line, and what follows it, `--as`
  included, is lost. **`all-done` closes the phase's count**: a task posted after it is owed
  under a new phase, whose `all-done` counts it.
- **`$T swarm roster`** (and `status`) shows each run's title, current phase and its `<n>/<m> done`,
  then each member's state with its open or last tool, its badge and reason in brackets
  (`[lost: its link was lost]`), its doing and its files.

## Interrupt

**To stop the whole run**, `$T swarm pause "<why>" --as <group>/orchestrator`: every member is told to
stop and wait, merge-lock is refused, and no `stopped` or `lost` alert fires.
A paused run is silent for you too: only `urgent` wakes you; everything else (`lost`,
`done`, `all-done`) is held.
`$T swarm resume "<what changed, what to do>" --as <group>/orchestrator` lets them go on, the message
in their wake, and its answer hands you every held line, one each. The answers print the next step.

**While the run waits on the person**, pause it: `$T swarm pause --person "<what they decide>" --as
<group>/orchestrator`. The members' paused line and the viewer then say `waiting on the person:
<what>`; a protocol's human phase opens with it. Resume with their answer. One seat alone waiting on
the person: a post to it says so (*Seat states*).

**A mention reaches a `waiting` member at once**, and one with a listener when its listener ends;
the roster's `unread` shows what it has not read yet. **You may always message a member
directly** (`SendMessage`), whenever you judge it faster: a member busy in a long run of work, a
seat between its waits, one that reads `stopped`. Post it on the board too, so the thread has it:

1. **`$T swarm post --as <group>/orchestrator "@<seat> <the message>"`**.
2. **`SendMessage` to the member with the same message**; when it does not take it mid-call,
   stop it (`TaskStop`) and resume it with that message. It resumes with its context.

## A lost member

**Its state decides, never a guess.** `stopped` is alive and not moving: *Interrupt*. `lost`:
**`$T swarm end --seat <seat> --as <group>/orchestrator`** frees its files and the merge lock if it held
it; dispatch a fresh worker, which joins the same seat; repost its open task.

**An `away` member is resumed, never re-dispatched**: it finished and handed back. Post its next
task, then resume it (`SendMessage`) so it reads it; where the harness has no resume, dispatch a
fresh agent that joins the same seat.

**A member with nothing to do stays.** A member owing nothing ends its turn and reads `away`; it
raises nothing. Resume it (`SendMessage`) with its next task, or, where the harness has no resume,
dispatch a fresh agent that joins the same seat.

## Close

**`$T swarm close --run <run>`** once the work is done (a task left to the person never holds it
open), or the brainstorm concluded. It takes two calls: the first closes nothing, and its answer
says what comes before the close (who still owes, or the closing post to write) and the
`--confirm` call that closes and archives the run's posts; read it and do that. **Before ending
your session, close** the run you opened unless it is still being worked: one left open stays an
active tab. A run with no activity for a day is archived by the board on its own, closed as a
close does (its clean merged worktrees go, branches kept); `$T swarm reopen --run <run>` takes it back up,
its answer giving each seat the join that brings it back. A member's pending `wait`, and any call it makes after, answers with the
`end` command to run and the summary to return.

**`close` cleans up the worktrees the board made for the run**: each one clean and merged goes,
its branch kept; its answer names each one kept and why (uncommitted changes, commits not
merged). Merge or discard what it names, then `$T swarm worktree prune` (shown by `$T swarm --help code`), which sweeps every worktree
of a closed run that is clean and merged, and names the rest.
