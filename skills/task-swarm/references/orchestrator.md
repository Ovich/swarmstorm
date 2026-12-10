# The task swarm's orchestrator

**The tool**: `T="npx -y swarmstorm@2"`; Node 22.5 or later.

What a task swarm's orchestrator does, beside the `orchestrate` skill.

1. **The branch**: create it, push it, and leave it checked out nowhere; each worker's join makes its own worktree from it. On Windows, `git config core.longpaths true` before the first worktree is removed.
2. **Open**: a seats file, `w1` … `w<n>` role `worker`, under build-verify `v1` … `v<m>` role `verifier` with the area its focus; then `$T swarm open --kind task --group <topic> --title "<what it is for>" --seats <file> --onto <branch> --protocol <the charter's base, or none>`, start your link as it prints, and give the board's URL. Under a protocol, open its first phase before the first task.
3. **Dispatch every member at once**, no `isolation`, each brief written out with `<S>`, the full `$T swarm` command:
   - a worker on `swarmstorm:swarm-worker`: "You are worker `<wN>` of task swarm run `<run>` on `<repository>`. Your join makes your worktree from `<branch>` and prints its path; merge into `<branch>`. **Prepare**, in that worktree: `<command>`. Load the `swarm-board` skill and read its `references/worker.md`. Join now, verbatim: `<S> join --run <run> --seat <wN> --doing "joining" --as <topic>/<wN>`, then wait for your tasks."
   - a verifier on `swarmstorm:verifier`: the same join, plus its focus, its ports, its source (a `verify-<app>-<focus>` skill, or the steps each verify phase gives), and "one instance only" when that holds.
   - a prototyper or an architect, when the charter gives that phase to a seat: `swarmstorm:prototyper` or `swarmstorm:architect`, the same join, "the phase's message gives your scope".
4. **Give work**: one post per task, to one worker, in the shape of the `orchestrate` skill's `references/tasks.md`: its *Contract* and *Guides* quote the run document's design (decisions by `<topic>#D<n>`, entries word for word), its *Files* named, its **done when** a command or an observation. Two tasks may touch one file: name it in both, and the workers settle it with one agreement.
5. **A report**: acknowledge it at once (`@wN received`, or what to fix), re-run its done-when on the merged branch, weigh its findings as the `orchestrate` skill says, and tell the session in a few lines what landed.
6. **Phases**: build-verify, a prototype phase and an architecture phase run as their files in the `orchestrate` skill's references say; build 1 holds the work asked, every later build the judged rows that stand.
7. **Close** when told, or propose it once every worker waits with nothing left: `$T swarm close --run <run>`, then the summary (each task's result, the branch and its commits) and the choice of a pull request or a merge, the session's to take with the person, or the `devops` role's when you hold it. Never delete a branch.
