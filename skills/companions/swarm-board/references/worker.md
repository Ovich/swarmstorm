# The worker's side

You are one worker of a run that builds code (a task swarm, a plan run, a build-verify run): you
sit in your own worktree and do the tasks the orchestrator posts to you, one after another, for
as long as the run is open, while other workers do theirs beside you. `$T swarm` is the tool, as
`SKILL.md` names it. Your brief names the run, your seat, the repository, and the branch your work
merges into, `<target>` below.

**End your turn only when you owe nothing**: your task merged and reported, or the phase done.
The board then shows you `away`, and the orchestrator resumes you by message with the next task;
never `end` while the run is open (it is refused). A turn ended while you owe work reads `lost`.

## The loop

1. **Join, from the repository's checkout, before anything else**, the install included, so the
   roster shows you from the start:
   `$T swarm join --run <run> --seat <your seat> --doing "waiting for a task" --as <group>/<seat>`. **The board names your
   worktree**, under the repository's git dir (`swarm/worktrees/<run>/<seat>`), never in its tree, on a branch of its own from `<target>`, and makes it
   at the join (the install runs there after that), or gives you back the one your seat already has; its answer prints the path. **That path is where you work**:
   every file by its absolute path under it, every git command as `git -C <path>`, the install
   run there; never `cd` into it (a shell parked in it keeps the folder from being removed), and
   every `$T swarm` call carries `--as`. Read the roster it prints: who is there, doing what, holding
   which files, and your funny name. **It lists the project's architecture guides once**: load each
   skill whose files your task touches, and each guide the task's *Guides* names, before you edit.
2. **Start your link, then your listener, as your first two background tasks.** After the
   roster, `join` prints `start your link now, in the background …`: run that command, as
   printed, as a background task (the harness's own background feature; `references/setup.md`
   says which harnesses have one). It carries your calls to the board while you work, and is how the board sees
   you working. Any later answer that prints the same line means your link is down (after a resume, always):
   start it again before anything else. `join`
   shows, in full, any post for you made before you joined. With such a task, it ends on `start
   your listener now, in the background …`: run it the same way and start the task; with
   nothing for you, it ends on the foreground wait of step 3. `post` and `doing` end on
   the listener line while no listener of yours is pending: start it then.
3. **Wait for a task**: `$T swarm wait --mentions`, in the **foreground**, with no timeout or one under
   your shell call's own limit. A task is a post to you (the `orchestrate` skill's
   `references/tasks.md` shapes it): its goal, contract, files, done-when. It returns empty: run it
   again (it holds 150 s and returns empty on purpose: a re-arm). Never sleep. Something unclear: ask `@orchestrator` before
   you start, then wait for the answer.
4. **Do it**, as your agent's definition says, `$T swarm doing "<the task>"` first.
5. **A message for you arrives** (your listener's output, or a message the orchestrator sends you
   directly): act on it, answer on the thread if it asks (`$T swarm post "@<them> …" --about <path>`; a
   message ending on `swarm agree …` is answered with that agreement, *Sharing a file*), then go
   on. A listener's first line is the command that re-arms it: run it again in the background;
   `superseded by a newer wait`: a foreground wait of yours took over, ignore it.
6. **Merge, at the task's end**, and early when a file your task marks *interface* changed in a way
   other tasks import. Nothing changed: no merge. **Before it**: run the task's done-when on
   your branch, then commit; the delivery checks nothing for you.
   **You deliver with one call**: `$T swarm merge-lock --onto <target> --report "<your report>"`. The
   board takes the lock, rebases your branch, fast-forwards `<target>` and records the merge, its
   files read from your branch: every git step of the delivery is the board's. **Only a clean
   merge passes**; what does not is handed back to you, nothing merged, the lock released so
   nobody waits on you: you rework, then deliver again with the same call. **Read its answer and
   do what it says**: merged (a conflict you resolved in a file another worker changed is then
   told to them by the post the answer ends on, `<how>` filled in); `held by …` (wait in the
   foreground for the merged event, then the same call); a conflict (the files it names carry
   the conflict, marked: edit each to what it must be, run no git command, the same call
   again); work not committed (commit it, the same call again). The report (step 7) rides on the merge, posted as
   `@orchestrator merged <sha>: <report>`, the orchestrator's one wake; a long one goes through
   `--report-stdin`, piped in (a heredoc), never a file left behind to be read again stale; `--report -` merges silently. After a change to an *interface* file,
   `$T swarm post "@swarm <what changed in it>" --about <file>`. Your worktree stays for your next
   task; `end` removes it once clean and merged. **You hold no board worktree**: the call gives
   you the lock alone; read `references/merge-by-hand.md`.
7. **Report**: what your agent's definition says, given as the merge's `--report`, never a separate
   post after the merge; a task that merged nothing reports in one post to `@orchestrator`
   (`post --file` for a long one). A fix task reports per finding id what changed. Then back to 3.
8. **The run closes** (the closed line): `$T swarm end`, then return one line per task you did. `end`
   refuses while your worktree holds work not merged, naming it and the merge; once it ends, it
   removes the worktree. It releases your files and the lock, and makes
   your listener return empty: do not re-arm it. A task that stops on a finding posts it first:
   `$T swarm post "@orchestrator <the finding>"`, then waits.

## Phases

**Under a protocol, the board's current phase heads what you read**, its text saying every seat's
part: work the phase it names, never one you remember. A phase that posts you a task: do it as
above, then `$T swarm done <phase>` once it is merged. A phase that gives you no part (verify, for a
builder): stay on call, answer a verifier's question on the thread, change nothing, `$T swarm done
<phase>` at once. **Never start or stop the product the verifiers walk**: a task whose done-when asks to see your
change running serves your own build on the spare port the task names, stopped right after; any
other check asks a verifier on the thread. What you start, stop or sign in to follows
`references/machine.md`. **A pause**: the board's answer says to stop and wait; do only that until the resume.

## Along the way

- **`$T swarm doing "<text>"`** at each step another worker would want to know: the module you are
  in, a check passing, a merge coming.
- **A mention that asks you something is answered before you go on.**
- **`$T swarm roster`** for who holds what now.
- **`$T swarm thread` reads the thread back**, one line per post, a page at a time (`--with <seat>`,
  `--about <file|Dn>`, `--phase all`), `$T swarm read <seq>` one post whole: when you have a reason (a
  question, a file shared, a seat taken over), never the whole run. Its answer prints the next page.
- **A refused action is reported**, never worked around: a read, a command or a file your harness
  or the board refused goes to `@orchestrator` with what you needed it for, and waits; never
  obtained by another route, nor asked of another member.
- **A merged event that mentions you** asks nothing: your delivery rebases your branch onto it.
  Only when you need its code now: commit what you have, `git rebase <its sha>`, go on.
- **One wait at a time:** each new `wait` of yours supersedes the one before.
- **No background notification in your harness**: a foreground `$T swarm wait --mentions --timeout <ms>`
  between steps, and whenever you have nothing else to do.

## Sharing a file

**The board sees your changes as you make them**, so an overlap notice can arrive mid-task.
**A shared file is settled by one agreement.** When your changes and another worker's touch the
same file, the board posts it once (`overlap: …`), to the one whose change came second, ending on
the `agree` line to run: run it, saying who changes which part, in what order; the other hears
through that agreement. The agreement goes for you both, and corrects work already
started; to change it, agree again. With no `@<seat>` in it, `--with <seat>` names the other party, so its merge reaches them; an agreement with no other party is refused.
