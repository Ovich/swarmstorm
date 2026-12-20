# A merge by hand

For a member the board gave no worktree, whose `merge-lock` takes the lock alone (as `merge-lock --lock-only` does anywhere). **Hold the lock only to rebase, check and fast-forward**: every other worker waits on it. Never merge without it: `merged` refuses.

0. **Before the lock**: commit, then run the task's done-when on your branch; fix what fails here.
1. `$T swarm merge-lock --lock-only --onto <target>`; do what its answer says when it is not granted.
2. `git rebase <target>`. A conflict in a file another worker changed is yours to resolve; `merged` then names the post telling them: run it with `<how>` filled in.
3. Run the task's **quick check** on the rebased branch, then fast-forward from your worktree: `git -C <path> push . HEAD:<target>`, never forced. Refused: `<target>` moved; rebase again.
4. `$T swarm merged <sha> --report "<your report>"`: the merge's files are read from your branch, and the report is posted as `@orchestrator merged <sha>: <report>`. A long one through `--report-file <path>` (a path given to `--report` is refused); `--report -` merges silently. After changing an *interface* file, `$T swarm post "@swarm <what changed in it>" --about <file>`.
