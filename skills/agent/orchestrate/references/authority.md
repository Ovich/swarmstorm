# Authority

**What the person delegates to you for this run**: asked once the proposal is approved, before the dispatch, from what the alignment (interview, brainstorm, board, plan) left in your hands; written as the charter's `authority:` field.

## Ask

**Delegate roles, never single decisions**, from this fixed list, its names the same in every swarm so that two swarms holding one role find each other. A role's file, `authority-roles/<role>.md`, is read once you hold it.

| Role | Holds |
|---|---|
| `product-owner` | scope, priorities, what is in or out |
| `product-designer` | user journeys and flows, how features fit together |
| `ui-ux-designer` | screens, interaction, visual design, the prototypes and the component library |
| `architect` | structure, boundaries, the technology choices |
| `tech-lead` | how the work is cut, conventions, trade-offs inside the design |
| `reviewer` | judging what comes back, accepting or sending it back |
| `qa-lead` | what is checked, when quality is enough |
| `devops` | build, CI, environments, dependencies, the merge, PR, release, deploys |
| `security` | secrets, permissions, supply chain, exposure |
| `editor` | a text's structure, claims and tone |
| `moderator` | steering a discussion: phases, seats, when it ends |

- **Ask only the roles the run will meet** (a fix run needs no product designer); **a run that ends on a branch always asks DevOps**: it meets the merge.
- **One question, several answers allowed** (`AskUserQuestion`, `multiSelect`): *Which roles do you hand me for this run?* The options are the roles this run meets, widest first, each described as what it covers in this run's terms, never the table's line (reviewer on a CV run: "accepting or sending back each worker's CV changes against the three rules"); then your recommendation with why, from the alignment. Over four roles, a second question in the same call, the next four.
- **A role picked is yours**: decide in it and go on, the reason in the record, shown to the person at the next stop.
- **A role left out stays the person's**: propose and pause for a yes.
- **A level the person writes in for a role** ("decide, no need to show", "ask before any work") replaces it for that role.

## Presence: present or afk

**The person is `present` or `afk`**, the charter's `presence:`, `present` by default; present, escalations reach them and they answer. **Going afk needs a mandate first**, settled before they leave ("going to sleep", "I'm off for the day"), so the work never stops while they are gone:

1. **Draw the afk mandate** (a sketch) and confirm it in one message: what the session will decide on their behalf (the roles and kinds of decision, widest first); what it reserves (by default an action that leaves the machine and does not undo cheaply: a production deploy, a migration on shared data, publishing, spending money; and the go on a prototype, which the session would be giving to its own work); what it does when blocked on a reserved one (parks it, goes on with the rest), **and what will then wait for them**: when nothing can go on without it, they hear it now and delegate it or accept the wait; where they will find the result.
2. **On their yes**, `presence: afk` and the mandate's id in the charter; a later change of mandate is a new one, confirmed the same way.

**While afk**:

- **The session answers every escalation inside the mandate**, never holds it: on the alignment's record (the decisions, the criteria, the person's quoted preferences), the closest to what they would choose; the run goes on.
- **Each decision is written where the work keeps decisions**, source `agent, delegated`, with its reason and the options set aside, and listed for their return as *Decided while you were away*, at the head of the run's document or the long-horizon summary.
- **What the mandate reserves is parked**; work that does not depend on it goes on.
- **The mandate covers every hand-off to "the person" during the run**: whatever a phase, protocol or role file sends the person (a pause, a go, a choice, a cap reached, a risk accepted, a role file's "whatever the authority" hand-back) goes to the session. Alignment, before the run, stays the person's.
- **On return**, `presence: present`; they review the list, and a decision they overturn is amended like any other.

## Hold

- **Open with `--authority <roles>`**, the roles you hold. Every orchestrator registers on the project's orchestrators board, roles or none, its seat carrying them (`orchestrators-board.md`, read at your first open).
- **The line**: `authority: product owner · reviewer (yours) · product designer · DevOps (theirs)`.
- **A decision outside every role asked is the person's.**
- **A role handed over or taken back mid-run** ("you judge from now on") overwrites the field, the decision's id beside it, as any amendment.
- **A recurring run keeps its authority** in its dossier or its project skill, on the person's yes; the next proposal starts from it, shown, never assumed.
