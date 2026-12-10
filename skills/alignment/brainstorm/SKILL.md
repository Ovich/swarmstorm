---
name: brainstorm
description: "Use when a person wants to think an idea through with the agent and keep the discussion. Produces a board in aiview with the decisions, diagrams and findings. Not for several agents (brainswarm) or a plan."
---

**The discussion lives in one board from the first question, never in chat**: `YYYY-MM-DD-<topic>.brainstorm.md` through the `aiview` skill, kind `brainstorm`, tag and group the topic. A resuming session reads the board before asking anything again.

**Show, then ask**: an option, a flow or a change is drawn before it is described, a diagram through the `write-diagrams` skill or a sketch through the `sketch` skill; the person validates a picture faster than a paragraph. Text carries only what a picture cannot.

**Run the `interview` skill**, writing each answer into the board as it lands. A swarm of seats on it is the `brainswarm` skill, on this board.

**The board, in this order:**

- **Human part**, as the `aiview` skill's `references/human-part.md` says, refreshed at each settled decision.
- **Strategy**, a brainswarm only.
- **Decisions**: the rows of the `interview` skill's `references/decisions.md`, plus `Log` (the entry, `Q7`); the `experiments` option is its first row.
- **Context being built on.**
- **Diagrams and sketches**, drawn during the questions, each beside the decision it served.
- **What ran**: the recipes the experiments hand back.
- **Interview log**, last: per question, verbatim, the options, the recommendation, the answer as given.

**No code in the repository for the thing discussed.** **Close** on what is agreed and what is open.
