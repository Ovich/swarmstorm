# The shared machine

The machine is shared by your run's other members, by other runs and by the person: what you kill, sign into or leave running reaches them all.

## The four rules

1. **Stop only what you started, by its PID** (`taskkill /PID <pid> /T /F`, `kill <pid>`): keep the PID of every process you start. Never by name or pattern (`taskkill /IM`, `pkill`, `killall`, `Stop-Process -Name`, a kill fed by a process list filtered on its command line), never by port: either reaches another member's tests or servers. Such a kill reaches your orchestrator at once as `breach <member>: <command>`.
2. **Never act as the person**: not their account, browser, profile or live data. Work on a copy of the data, with a profile and an account of your own.
3. **Use a port, a running app, a database or a browser profile only as your brief gives it**: your own range, instance, profile. Ask on the board before using one another member may use.
4. **Stop what you started before you report**, unless the task says to keep it up.

## A watched browser

The run's shared browser window, driven through a browser MCP as the project's verify skill sets it up: **one hand on a window at a time** (your own window and ports when your brief gives them), **every script run in a page carries its own time limit** (a promise that never settles outlasts any tool timeout), and it stays running unless you started it.
