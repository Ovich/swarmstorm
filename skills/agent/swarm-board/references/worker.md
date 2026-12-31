# The worker's side

You do, in your own worktree, the tasks the orchestrator posts to you, one after another while the run is open. Your brief names the run, your seat, the repository and the branch your work merges into, `<target>` below.

**End your turn only when you owe nothing**: your task merged and reported, or the phase done. You then read `away`, which is being on call, and are resumed by message; ended owing work, you read `lost`. Never `end` while the run is open.

## The loop

1. **Join from the repository's checkout before anything else**, the install included: `$T swarm join --run <run> --seat <your seat> --doing "waiting for a task" --as <group>/<seat>`. The board makes your worktree from `<target>`, or gives back your seat's, and prints its path.
   - **Work in that path**: files by absolute path, git as `git -C <path>`, the install run there; never `cd` into it; every `$T swarm` call carries `--as`.
   - **Read the roster**: who holds which files, your funny name. **Load each architecture guide it lists** whose files your task touches, and each the task's *Guides* names, before you edit.
2. **Start your link, then your listener, as background tasks, each as its answer prints it** (harnesses with background tasks: `references/setup.md`). A later answer printing either line again: start it again first, unless you were refused permission or told not to.
3. **Wait for a task**: `$T swarm wait --mentions` in the **foreground**, no timeout or one under your shell call's limit; empty after 150 s, run it again; never sleep. A task is a post (the `orchestrate` skill's `references/tasks.md`). Unclear: ask `@orchestrator` before you start, and wait.
4. **Do it** as your agent's definition says, `$T swarm doing "<the task>"` first.
5. **A message for you** (your listener, or the orchestrator directly): act on it first, answer on the thread when asked (`$T swarm post "@<them> …" --about <path>`; one ending on `swarm agree …` with that agreement, *Sharing a file*), re-arm the listener with its first line, go on.
6. **Merge at the task's end**, and early when a file your task marks *interface* changed in a way other tasks import; nothing changed, no merge.
   - **First run the task's done-when and the narrow tests it names, never the full suites**, then commit.
   - **Deliver with one call**: `$T swarm merge-lock --onto <target> --report "<your report>"`. The board merges one worker at a time: it takes the lock, rebases your branch, fast-forwards `<target>` and records the merge. **Only a clean merge passes**; anything else comes back unmerged, the lock released: do what the answer says, then the same call again.
   - **The report rides on the merge** as `@orchestrator merged <sha>: <report>`, a long one piped through `--report-stdin` (a heredoc, never a file left behind), `--report -` silent.
   - **After changing an *interface* file**: `$T swarm post "@swarm <what changed in it>" --about <file>`.
   - **No board worktree**: the call gives you the lock alone; `references/merge-by-hand.md`.
7. **Report** what your agent's definition says, as the merge's `--report`, never a post after it. A task that merged nothing: one post to `@orchestrator` (`post --file` when long). A fix task: what changed per finding id. Stopped on a finding: `$T swarm post "@orchestrator <the finding>"`, then wait. Back to 3.
8. **The run closes**: `$T swarm end` (refused while work is unmerged; it removes your worktree and ends your listener, not re-armed), then return one line per task you did.

## Phases

**Work the phase that heads what you read**, never one you remember.

- **It posts you a task**: do it, then `$T swarm done <phase>` once merged.
- **It gives you no part** (verify, for a builder): stay on call, answer a verifier on the thread, change nothing, `$T swarm done <phase>` at once.
- **Never start or stop the product the verifiers walk**: a done-when that asks to see your change running serves your own build on the spare port the task names, stopped right after; any other check is asked of a verifier. Anything you start, stop or sign in to: `references/machine.md`.
- **A pause**: stop and wait until the resume.

## Along the way

- **`$T swarm doing "<text>"`** at each step another worker would want to know: the module you are in, a check passing, a merge coming.
- **A mention that asks you something is answered before you go on.**
- **`$T swarm roster`** for who holds what; **`$T swarm thread`** and **`$T swarm read <seq>`** only with a reason, never the whole run.
- **A refused action** (by your harness or the board) goes to `@orchestrator` with what you needed it for, and you wait; never another route, never another member.
- **A merged event that mentions you asks nothing**; need its code now: commit, `git rebase <its sha>`.
- **One wait at a time**: a new `wait` supersedes the last.
- **No background notification in your harness**: a foreground `$T swarm wait --mentions --timeout <ms>` between steps and when idle.

## Sharing a file

**The board sees your changes as you make them**, so an overlap notice can come mid-task. **A shared file is settled by one agreement**: the board posts an overlap that lasts once, all its files in one post, to the worker whose change came second, ending on the `agree` line. Run it, saying who changes which part, in what order; the other hears through it. It binds you both and corrects work already started; to change it, agree again. With no `@<seat>` in it, `--with <seat>` names the other party; one with no other party is refused.
