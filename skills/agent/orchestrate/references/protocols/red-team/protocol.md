# Protocol: red team

Red seats attack a target (a plan, an architecture, a spec, an API, a migration, an LLM feature,
code, a decision) to find how it fails before reality does; blue seats defend, each attack fixed,
mitigated, accepted or disputed; a white cell, on neither side, rules on every attack. Out: the
judged attack table, the changes blue proposed, the register of remaining risks, the debrief.

**Runs on** a brainswarm (the `brainswarm` skill). **The talk is the point**: an attack builds on
another, a defence answers the attack it names, a re-attack probes the defence.

**The loop**: after the first round, cycle `reattack` → `defend` → `adjudicate`; goal
(recommended) no blocker or major standing **and every row closed by a fix or a mitigation
re-attacked once**, a `question for the person` row waiting for the close; cap 1. A `reattack`
that lands nothing new and reopens nothing ends the loop.

**Record**: `documents.md`, read before writing it. Swarm kind `brainstorm`. **Seats**: `seats.md`,
read before writing the strategy's seats, with the angles per kind of target. **In the brief**,
*The questions* are the target and the objective; `--about` carries a row's id (`--about r2-F3`).

## The rules of engagement

The strategy's fields, settled with the person before the dispatch, each the person's to change:

| Field | Content | Recommended |
|---|---|---|
| target | what is attacked, named so a seat can read it: a document, a path in the repository, a branch | from the ask |
| objective | what a landed attack is, in the target's terms: data lost, a step that cannot be undone, two builders reading one sentence two ways, a cost out of bounds, a secret reachable | from the kind of target (`seats.md`) |
| adversary | who red plays (an outsider, a user with too much access, a careless operator, a competitor, a skeptical reviewer) and what it knows: `white-box` (all of the target) or `black-box` (only what that adversary would see, named) | from the kind of target; `white-box` |
| scope | what may be attacked and what may not, each named | the whole target; its dependencies out |
| methods | `reasoning`: from reading alone; `sandbox`: experiments in each seat's own sandbox outside the repository, only their recipe coming back; red proves an attack, blue and white test a fix (the brief adds `**Experiments**: yes, in your own sandbox at <path>`) | `reasoning`; `sandbox` when the target is code |
| prohibited | what no seat ever does: touch a live system or real data, use a real credential, reach an outside network, change the repository | all of these |
| stop | a real secret, real data or a live weakness found: the seat stops, tells `@orchestrator` alone what and where, never on the thread, never uses it; you pause the run and tell the session | as written |
| angles | one red seat per attack angle, each named | from the kind of target (`seats.md`), 2 to 3 |
| blue | the defending seats: one who knows the target's intent; with two, each owns named parts, a row going to the owner of its `where` | 1 |
| white | `seat`: a white cell seat rules; `orchestrator`: you rule | `seat` |
| recon | `shared`: red maps the target together and divides it; `blind`: each maps it alone, in a private file, before seeing the others' | `shared` |
| accept | who may accept a standing risk: `person` (blue proposes, the person decides at the close), or the weights white may accept within the charter's authority | `person` for blocker and major, white for minor |
| budget | as shared | 45 minutes |

**`prohibited` and `stop` bind every seat**, whatever its angle or phase.

## The attack table

**The `orchestrate` skill's findings table** (`references/findings.md`), one row per attack, ids
`<seat>-F<n>` (`r2-F3`), kept for the whole run:

- **`weight`**: `blocker` (the target cannot go ahead as it is), `major` (it fails in a case it must
  hold), `minor` (it holds, with a cost or a rough edge), `unverified` (a `Q` row: the evidence
  cannot settle it; never a `blocker`).
- **`where`**: a section, a step, an endpoint, a file and line.
- **`what`**: the attack as a scenario a reader can follow, the move and what then happens (a chain
  of attacks is one row, its steps here), then `impact: …; likelihood: …` apart, the likelihood a condition that must hold or "any day".
- **`expected (source)`**: the property broken and what says the target must hold it.
- **`seen by`**: the seat, and the recipe when an experiment proved it.
- **Blue's `answer`**, a column filled before white judges: `fixed: <the change, as text or a
  diff>`, `mitigated: <what lowers its weight, and to what; its owner>`, `accept: <the risk, why it
  is worth carrying; its owner>`, or `disputed: <why it does not land, with the source>`. An owner
  is a role, never a person's name.
- **White's `judgement`**: those of `references/findings.md` (`closed` when a fix or a mitigation
  holds, `not a fault` for an upheld dispute), plus `accepted` within the `accept` field; an accept
  beyond it is `question for the person`, decided at the close, never on the thread.

## Phases

Each phase opens `--for` the seats it names, `debrief` for every seat; what it asks of them is its message (*Phase messages*).

| Phase | Who | May not | You, after |
|---|---|---|---|
| **1 recon** | red | attack yet | with `recon: blind` (maps in `<private>/<seat>-recon.md`, a folder you make beside the record), post the maps at `all-done`; divide any overlap |
| **2 attack** | red | post a row without a scenario or its evidence (the line of the target, the recipe, the case); attack what the scope leaves out | — |
| **3 defend** | blue | edit the target (a change is proposed, never applied); leave a row unanswered | — |
| **4 adjudicate** | white | attack or defend | `reattack` while the loop allows and the goal is not met, else `debrief` |
| **5 reattack** | red | reopen a row white closed without new evidence | `defend` and `adjudicate` again |
| **6 debrief** | every seat | reopen a row | the register and the debrief on the record |

**The rows of a round**: round 1, every row of `attack`; later, the rows its `reattack` posted or
reopened, and those white left `stands`.

**With `white: orchestrator`**: no white seat, no `adjudicate`; at `defend`'s `all-done` you post
the judged table, then open `reattack` or `debrief`, and write white's part of the debrief.

## Close

After `debrief`, the record ends on the register (every row standing, accepted or waiting for the
person: weight, impact, likelihood, owner, the change or watch that would retire it), then every
proposed change with the rows it answers, in the target's order, ready to apply: the target's
owner applies them after the close, on the person's yes.

## Phase messages

| phase | text |
|---|---|
| recon | `Recon of <target>, within the rules of engagement (<dossier or record>). Red: map it from your angle and post the surfaces you will attack, dividing them with the other red seats<; blind: write your map to <private>/<seat>-recon.md, never posted>; then done recon.` |
| attack | `Attack. Red: your rows, ids <seat>-F<n>, each a scenario with impact and likelihood apart and its source; build on another's row by naming it and mentioning its seat; ending @orchestrator, then done attack.` |
| defend | `Defend, round <n>. Rows: <ids, #seq…>. Blue: answer each row of your parts, fixed with the change, mitigated or accept with the owner, or disputed with the source; never edit the target; ending @orchestrator, then done defend.` |
| adjudicate | `Adjudicate, round <n>. Rows and answers: <#seq…>. White: rule on every row from both sides' sources, a fix checked against its attack; post the judged table ending on the goal, @orchestrator, then done adjudicate.` |
| reattack | `Reattack, round <n> of <cap + 1>. Judged table #<seq>. Red: probe each row closed by a fix or a mitigation, each upheld dispute, and what each change touched; a new row only where a change opened it; ending @orchestrator, then done reattack.` |
| debrief | `Debrief. Red: what you would attack next and why. Blue: what the target should learn. White: the residual risks in one paragraph. One post each, ending @orchestrator, then done debrief.` |
