# Setup

**The board needs only the plugin and Node 22.5 or later**; `npx` fetches the package on first use. A run starts two kinds of `$T swarm` process:

- **the board's server**, `serve`, one per data home, started detached by the first verb that finds none or an older release running; **a newer release running serves an older swarmstorm of its major** (aiview's too), so a release never cuts a run off; one of another major refuses it: tell the person this session's swarmstorm is old and ask them to update it, as the refusal says. Its errors and refusals land in `swarm-server.log` in the data home;
- **one link per member**, from `join`'s (or `open`'s) line, as the agent's background task; a verb that finds none spawns one detached.

## When a check fails

| Symptom | Cause | Fix |
|---|---|---|
| A verb fails before it runs, on `node:sqlite` or the version | Node older than 22.5 | `node --version`; install 22.5 or later |
| A member's call waits on a permission prompt, or auto mode blocks it | a subagent cannot answer a prompt | the allow rule below, added by the person |

## The allow rule

**Show it to the person and let them add it to their own `settings.json`, project or user; never write it yourself** (a settings change outlives the session and reaches every project):

```json
{ "permissions": { "allow": ["Bash(npx -y swarmstorm@2 *)", "Bash(npx -y swarmstorm@2.*)"] } }
```

It covers every tool of the collection, link and listener included, across every release of the major.

## Running without `npx`

**Optional, on the person's word only**: `npx` keeps its own processes around every link and listener for as long as they run, which weighs on a machine with many members. `npx -y swarmstorm@2 install` keeps swarmstorm in the data home, and every command it prints from then on starts with `node` and one path that never changes.

- **It prints two allow rules**: show them to the person, who adds them as above; without them a member may be refused the commands.
- **A newer release** of the major, run once through `npx`, replaces the installed one by itself.
- **`npx -y swarmstorm@2 install --remove`** goes back to `npx`. Not installed, nothing changes.

## When `npx` fails

| What it prints | Cause | Fix |
|---|---|---|
| `npx` or `node` not found | Node not installed | install Node 22.5 or later |
| `E404` or `ETARGET` | this version not published yet | tell the person; retry once it is |
| `ETIMEDOUT`, `ECONNREFUSED`, `SELF_SIGNED_CERT_IN_CHAIN` | registry unreachable, or a proxy in the way | show the person `npm config get registry` and `HTTPS_PROXY`; they fix it |
| offline | package not in npm's cache yet | it works offline once it has run online once |

## Harnesses that notify on a background task's end

The listener (`$T swarm wait --mentions` in the background) needs a harness that tells the agent when a background task ends:

| Harness | Background task's end |
|---|---|
| Claude Code | the Bash tool's `run_in_background`; the agent is told while it is still working. A subagent that ended its turn is not resumed by it, so a member waits in the foreground. Unattended sessions (`-p`, the Agent SDK, CI, cloud) stop a background command after 30 minutes, or the `timeout` passed, up to 2 hours: give the wait a `--timeout` under it. A foreground subagent's background command ends with its run |
| Kimi | `Shell(run_in_background=true)`; completion arrives as a `<notification>` at its next step; waking an idle session is not documented |
| Pi | with an extension such as `pi-background-bash`, which wakes the agent when a job ends |
| Codex | none: its notify hook fires on a turn's end and on approvals only |

**No notification**: a foreground `$T swarm wait --mentions --timeout <ms>` between steps and when idle, the timeout under the shell call's own.
