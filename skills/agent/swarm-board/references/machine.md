# The shared machine

The machine is shared by your run's other members, by other runs and by the person: what you kill, sign into or leave running reaches them all.

## The rules

1. **Stop only what you started, by its PID** (`taskkill /PID <pid> /T /F`, `kill <pid>`): keep the PID of every process you start. Never by name or pattern (`taskkill /IM`, `pkill`, `killall`, `Stop-Process -Name`, a kill fed by a process list filtered on its command line), never by port: either reaches another member's tests or servers. Such a kill reaches your orchestrator at once as `breach <member>: <command>`.
2. **Never act as the person**: not their account, browser, profile or live data. Work on a copy of the data, with a profile and an account of your own.
3. **Use a port, a running app, a database or a browser profile only as your brief gives it**: your own range, instance, profile. Ask on the board before using one another member may use. The machine to yourself, for a benchmark or a load test, is the orchestrator's to grant (the `orchestrate` skill's `references/tasks.md`, *Verification scope*).
4. **Stop what you started before you report**, unless the task says to keep it up.
5. **On a run, every worktree is the board's**: a builder's comes from its join; a commit to check (a verifier's walk, the orchestrator re-running a done-when) gets your check, `$T swarm checkout <sha|branch>`, run again for a later commit. Both sit under `.git/swarm/worktrees`, removed by `end` and the run's close; never `git worktree add` on a run. **Off any run, one you make yourself goes under the repository's `.claude/worktrees/<topic>`**, never beside the repository or in a temp folder, and `git worktree remove` it before you report; when `git status` lists `.claude/worktrees/`, add that line to `.git/info/exclude`, never to `.gitignore`.

## A watched browser

The run's shared browser window, driven by the browser tool the project's verify skill names: **one hand on a window at a time** (your own window and ports when your brief gives them; looking together, in a window the person follows, a tab each: opened and closed by you, never another's touched, the window never resized, its theme never changed, other widths and themes in a headless browser), **every script run in a page carries its own time limit** (a promise that never settles outlasts any tool timeout), and it stays running unless you started it.
