# Handing a run to an orchestrator

**The session the person talks to keeps the person, the charters and what each run escalates; the
orchestrator it hands the run to holds the rest** (the opening, tasks, dispatch, watching, judged
findings, loop), so the session stays light and can hold several runs.

**The orchestrator works from what is written**: the charter (in the kind's document, or a brief
document of the run when the kind has none), the plan when there is one, the board. A fork's
inherited context is a bonus, never the source of truth.

## The brief

```markdown
You orchestrate run `<topic>` for the person, with the `orchestrate` skill<, the `<kind>` skill> and the `swarm-board` skill's orchestrator side. The charter is settled: `<document, aiview id>`, section `<charter>`; follow it, never amend it.

**Repository**: `<path>`, branch `<branch>`. **Open the run** as the kind's skill says, then dispatch its members.

**Escalate to me, never to the person**, one message each: a charter field that should change, a cap reached without the goal, a decision only the person can take, the run's close with its summary. I answer with the person's words, or with my own when they are afk.

Never end your turn while the run is open.
```

## By harness

| Harness | Hand off as | Its members |
|---|---|---|
| **Claude Code** | the plugin's `orchestrator` agent (`subagent_type: "swarmstorm:orchestrator"`), fresh, from the brief; or `subagent_type: "fork"` when the conversation holds what the charter does not say well (it inherits it). Background, either way. **A fork may be refused the `Agent` tool**: its first dispatch tells; then it prepares the briefs and this session dispatches, as the last row says. | the orchestrator dispatches them itself (`Agent`, nested): `swarm-worker`, `verifier`, `brainswarm-seat` |
| **Codex** | a spawned agent (`spawn_agent`, or asked in words: "spawn an orchestrator agent with this brief"), fresh context, the brief above; **`agents.max_depth` must be 2 or more** in the Codex config (`[agents]`), else it cannot spawn its members. Run it without waiting on it. | spawned by the orchestrator, each brief naming its skill side (the `swarm-board` skill's worker side, the `verifier` rules of the kind's skill), since Codex reads no plugin agent definitions |
| **Cursor** | a subagent in the background (`is_background: true`, or asked to run in the background), fresh context, the brief above; it needs the Task tool to launch its members (hooks or tool policies may block it). Cursor allows one level: the orchestrator launches the members, a member launches none. | the plugin's agents (`swarm-worker`, `verifier`, `brainswarm-seat`), which the Cursor plugin installs, launched by the orchestrator, each brief naming its skill side |
| **Nesting refused** (Codex at `max_depth` 1, a Cursor policy blocking the Task tool, a harness whose subagents cannot spawn) | the orchestrator still holds the run, but asks this session for each dispatch in its report (`dispatch w1–w3: <briefs' document>`); this session dispatches them and answers with the ids | dispatched here, on the orchestrator's briefs |

**Where an agent cannot be resumed**, a kept one (a prototyper, a design critic) is replaced by a fresh one given its own last report and the run's record.

**Before the first handoff in a Codex session, check `max_depth`** (`~/.codex/config.toml` or the
project's `.codex/config.toml`): below 2, say so to the person and offer to raise it, or run with
this session dispatching.

## While it runs

- **One line per escalation to the person**, naming the run, its question and your
  recommendation; their answer goes back to that orchestrator verbatim. When the person is afk, you
  answer it yourself within the afk mandate, as the `orchestrate` skill's `references/authority.md` says.
- **A change goes into the run's document first, then to its orchestrator on the board**: `npx -y swarmstorm@2 swarm tell --run <id> "<what changed, where it is written>"`, `--file <path>` when it is long. It wakes an orchestrator that is busy or paused, and the board keeps it; a direct message alone can sit unread until its turn ends.
- **Stages agreed after the handoff** ("fixes, then a check, then the release") go to the orchestrator as a list, one line
  each: the phase's name, who has a part in it, what ends it. In prose they stay in the message, and the board shows
  the person one phase that never moves.
- **The person may talk to a run on its board or through you**; either way its orchestrator acts.
- **An orchestrator that ends** (context spent, an error) is replaced by a fresh one from the same
  brief: the board and the documents hold where the run stands.
