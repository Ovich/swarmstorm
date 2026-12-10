# Protocol: red team

Red seats attack a target (a plan, an architecture, a spec, an API, a migration, an LLM feature,
code, a decision) to find how it fails before reality does; blue seats defend it, each attack
fixed, mitigated, accepted as a known risk or disputed; a white cell, on neither side, rules on
every attack. Out: the judged attack table, the changes blue proposed to the target, the
register of the risks that remain, and the debrief.

**Runs on** a brainswarm (the `brainswarm` skill). **The talk is the point**: an attack builds on
another, a defence answers the attack it names, a re-attack probes the defence; every post
reaches every seat.

**The loop**: cycle `reattack` → `defend` → `adjudicate`, after the first round; goal
(recommended) no blocker or major standing **and every row closed by a fix or a mitigation
re-attacked once**; cap 1. A row ruled `question for the person` does not count against the goal:
it waits for the close. A `reattack` that lands nothing new and reopens nothing ends the loop.

**Record**: its own (`documents.md`, read before writing it), each seat's `link`. Swarm kind
`brainstorm`. **Seats**: `seats.md`, read before writing the strategy's seats, with the angles
per kind of target. **In the brief**, *The questions* are the target and the objective; `--about`
carries a row's id (`--about r2-F3`).

## The rules of engagement

The strategy's fields below, settled with the person before the dispatch: the mandate every seat
works within. **Each is the person's to change**; the recommended values are standard red-team
practice.

| Field | Content | Recommended |
|---|---|---|
| target | what is attacked, named so a seat can read it: a document, a path in the repository, a branch | from the ask |
| objective | what a landed attack is, in the target's terms: data lost, a step that cannot be undone, two builders reading one sentence two ways, a cost out of bounds, a secret reachable | from the kind of target (`seats.md`) |
| adversary | who red plays (an outsider, a user with too much access, a careless operator, a competitor, a skeptical reviewer) and what it knows: `white-box` (reads all of the target) or `black-box` (only what that adversary would see, named) | from the kind of target; `white-box` |
| scope | what may be attacked and what may not, each named | the whole target; its dependencies out |
| methods | `reasoning`: from reading alone; `sandbox`: experiments in each seat's own sandbox outside the repository, a copy of the code running there if needed, only their recipe coming back; red uses it to prove an attack, blue and white to test a fix (the brief adds `**Experiments**: yes, in your own sandbox at <path>`) | `reasoning`; `sandbox` when the target is code |
| prohibited | what no seat ever does: touch a live system or real data, use a real credential, reach an outside network, change the repository | all of these |
| stop | what halts the exercise: a real secret, real data or a live weakness found. The seat stops, tells `@orchestrator` alone what it found and where, never on the thread, and never uses it; you pause the run and tell the session, which tells the person | as written |
| angles | one red seat per attack angle, each named | from the kind of target (`seats.md`), 2 to 3 |
| blue | the defending seats: one who knows the target's intent; with two, each owns named parts of the target, and a row goes to the owner of its `where` | 1 |
| white | `seat`: a white cell seat rules; `orchestrator`: you rule | `seat` |
| recon | `shared`: red seats map the target together and divide it; `blind`: each maps it alone, in a private file, before seeing the others' maps | `shared` |
| accept | who may accept a standing risk: `person` (blue proposes, the person decides at the close), or the weights white may accept within the charter's authority | `person` for blocker and major, white for minor |
| budget | as shared | 45 minutes |

## The attack table

**The orchestrate skill's findings table** (`references/findings.md`), one row per attack, ids
`<seat>-F<n>` (`r2-F3`), kept for the whole run:

- **`weight`**: `blocker` (the target cannot go ahead as it is), `major` (it fails in a case it
  must hold), `minor` (it holds, with a cost or a rough edge), `unverified` (a suspected attack the
  evidence cannot settle: a `Q` row).
- **`where`**: the part of the target attacked: a section, a step, an endpoint, a file and line.
- **`what`**: the attack as a scenario a reader can follow: the move and what then happens, then
  `impact: …; likelihood: …` apart, the likelihood as a condition that must hold or "any day".
- **`expected (source)`**: the property it breaks, and what says the target must hold it: the
  objective, a requirement, a decision.
- **`seen by`**: the seat, and the recipe when an experiment proved it.

**Two departures from `references/findings.md`**, both this protocol's: blue fills an **`answer`**
column before white judges, and white's `judgement` adds **`accepted`**.

- **Blue's `answer`**: `fixed: <the change to the target, as text or a diff>`, `mitigated: <what
  lowers its weight, and to what; its owner>`, `accept: <the risk, why it is worth carrying; its
  owner>`, or `disputed: <why it does not land, with the source>`. The owner is who will carry
  the risk or the watch: a role, never a person's name.
- **White's ruling**, the judged columns of `references/findings.md`: `stands`, `closed` (a fix or
  a mitigation holds), `reweighed <weight>`, `not a fault` (a dispute upheld), `accepted` (within
  the `accept` field), or `question for the person` (an accept beyond it).

## Phases

Each phase opens `--for` the seats it names; `debrief` for every seat.

| Phase | Who | May | May not | You, after |
|---|---|---|---|---|
| **1 recon** | red | map the target from its angle and post the surfaces it will attack, so the angles divide it (`recon: blind`: written to `<private>/<seat>-recon.md`, a folder you make beside the record, never posted) | attack yet | with `blind`, post the maps at `all-done`; the recon on the record; an overlap divided by you |
| **2 attack** | red | post its rows, each with its evidence; build on another seat's row, naming it and mentioning its seat (a chain of attacks is one row, its steps in `what`) | a row without a scenario or a source; attack what the scope leaves out | the rows on the record |
| **3 defend** | blue | answer every row of the round, each owned by the blue seat of its `where`: its `answer`, with the change, the owner or the reason | edit the target itself (a change is proposed, never applied); leave a row unanswered | the answers on the record |
| **4 adjudicate** | white | rule on every row of the round, a dispute weighed on both sides' sources, a fix checked against the attack it answers (in its sandbox when `methods: sandbox`); the judged table, ending on the goal | attack or defend | the judged table on the record; `reattack` while the loop allows and the goal is not met, else `debrief` |
| **5 reattack** | red | probe every row closed by a fix or a mitigation, every upheld dispute, and what each change touched; a new row only where a change opened it | reopen a row white closed without new evidence | the rows on the record; then `defend` and `adjudicate` again |
| **6 debrief** | every seat | one post each: red, what it would attack next and why; blue, what the target should learn; white, the residual risks in one paragraph | reopen a row | the record's register and debrief |

**The rows of a round**: round 1, every row of `attack`; each later round, the rows its
`reattack` posted or reopened, and the rows white left `stands`.

**With `white: orchestrator`** there is no white seat and no `adjudicate` phase: at `defend`'s
`all-done` you post the judged table yourself, then open `reattack` or `debrief`, and you write
white's part of the debrief.

## In every phase

- **Blue proposes, it never applies**: the target is changed after the close, by whoever owns it,
  on the person's yes; the record lists every proposed change with the row it answers.
- **White is on neither side**: it never attacks or defends, and rules from the sources alone.
- **An attack names its evidence**: the line of the target, the recipe, the case. An attack the
  evidence cannot settle is a `Q` row, never a `blocker`.
- **An accept beyond the `accept` field** goes to the person at the close, never decided on the
  thread.
- **The `prohibited` and `stop` fields bind every seat**, whatever its angle or its phase.

## Close

After `debrief`. The record ends on the register (every row still standing, accepted or waiting
for the person: its weight, impact, likelihood, owner, and the change or watch that would retire
it), then the proposed changes, in the target's order, ready to apply.

## Phase messages

| phase | text |
|---|---|
| recon | `Recon of <target>, within the rules of engagement (<dossier or record>). Red: map it from your angle and post the surfaces you will attack, dividing them with the other red seats<; blind: write your map to <private>/<seat>-recon.md, never posted>; then done recon.` |
| attack | `Attack. Red: your rows, ids <seat>-F<n>, each a scenario with impact and likelihood apart and its source; build on another's row by naming it and mentioning its seat; ending @orchestrator, then done attack.` |
| defend | `Defend, round <n>. Rows: <ids, #seq…>. Blue: answer each row of your parts, fixed with the change, mitigated or accept with the owner, or disputed with the source; never edit the target; ending @orchestrator, then done defend.` |
| adjudicate | `Adjudicate, round <n>. Rows and answers: <#seq…>. White: rule on every row from both sides' sources, a fix checked against its attack; post the judged table ending on the goal, @orchestrator, then done adjudicate.` |
| reattack | `Reattack, round <n> of <cap + 1>. Judged table #<seq>. Red: probe each row closed by a fix or a mitigation, each upheld dispute, and what each change touched; a new row only where a change opened it; ending @orchestrator, then done reattack.` |
| debrief | `Debrief. Red: what you would attack next and why. Blue: what the target should learn. White: the residual risks in one paragraph. One post each, ending @orchestrator, then done debrief.` |
