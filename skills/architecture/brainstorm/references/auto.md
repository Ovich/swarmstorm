# Auto brainstorm

A swarm of role seats debates the questions on the swarm board under a **protocol**, phase by
phase; you are the orchestrator and the board's only writer. The board's mechanics are the
`swarm` skill's (orchestrator side) for you, the `swarm-brainstorm-runner` skill's for the seats; dispatch is the
`orchestrate` skill's. In order:

## 1. The goal first

**The person says what they want to do and get.** When the ask already states it, take it
from the ask; ask only when it does not, one open question, nothing else asked with it.
Everything after the goal is recommended to the person, not asked.

## 2. The board

Open it as `SKILL.md` says, its human part's brief written from the goal.

## 3. Protocols

**A protocol is an ordered list of phases, and declares role slots.** A slot is a part to play
(`voices`, `judge`); the strategy fills each slot with one or more personas (seats), and may
add topic personas to a slot. The same cast can run under any protocol. **A phase row:**

| Field | Says |
|---|---|
| name | the phase, as `phase open` names it |
| who | the slot ids that speak in it |
| wake | what wakes a seat in it, derived from visibility: `each post` in an open phase (seats in `who`), `at close` in a blind one; a mention always wakes |
| visibility | `open`: seats see each other's posts as they land; `blind`: no seat sees another's post before the phase closes |
| mode | the moves a seat may make: `diverge`, ideas built on each other by `#seq`, judgement deferred, variety sought (in a blind phase: the seat's own varied ideas, built on what the briefing produced); `converge`, positions narrowed toward agreement |
| output | the shape of each post: one position per question, a full proposal, a bid, a verdict |
| exit | what closes it, checkable on the thread; the phase's share of the budget closes it regardless |
| workspace | `thread`, or `document` when the strategy opts into a shared document |

**A slot may declare its kind** (`writer`, `editor`, `gate`) when the protocol's reference gives
it that kind's method: `proposers (writer)`. **Each preset names the reference its seats read**,
in the `swarm-brainstorm-runner` skill's `references/`: how a seat acts in its phases, its
slots' methods, and the document's editing when a phase's workspace can be one.

**The six presets.** Each carries a label and a short description; the `skeptic` slot is in
every one, as section 5 says. `N` is the strategy's exchanges. **Every protocol opens with a
briefing phase**, open, every slot: the orchestrator posts the goal and the brief at its open,
the seats diverge until new posts add no new idea. **Every protocol is the idea cycle, then what to do with the ideas.** The idea cycle is common to all; a protocol is only its own phases after it, which work from the settled ideas (drafting, choosing, attacking, bidding, judging). **The briefing runs as the idea cycle**: the orchestrator gives the floor to one seat at a time (`floor: @<seat>` on the thread, one phase per idea, open to every seat, named `idea <n> · <seat>`); the seat presents one idea, every other seat answers it from its angle, and the phase closes once its outcome (kept, merged, dropped) is agreed and endorsed. **A judge seat is in every brainstorm**, like the skeptic: it brings no idea, rules each idea's outcome on its final shape (kept, merged, dropped) or sends it back to the angles, and rates how well it was processed; run it at a higher effort than the other seats. The orchestrator closes an idea's phase once the judge has ruled. **Anchors**: an idea that is a wording carries its exact text; whoever writes the result uses kept anchors word for word. **The orchestrator chooses the next presenter**: the seat whose role the ideas so far have not yet heard, the one whose objection was strongest, or the one the open questions need; every seat has the floor at least once, and the cycle ends when a full round brings no new idea. **A harvest follows every diverge phase**: one seat (the synthesizer, or the orchestrator when the protocol has none) posts the idea table, every distinct idea with its posts and a status the run must settle (kept, merged, or dropped with a reason); when the strategy grants an ideas file, the table is stored there, so the ideas outlive the run. The protocol's own phases follow, drawing on the table.

**open floor**: free talk on every question at once, settled by agreement and the skeptic's
endorsement. Fits a few seats (four or fewer) on questions that need back-and-forth; herds
with many seats. Slots: voices, skeptic. Seats read `references/open-floor.md`.

| name | who | wake | visibility | mode | output | exit | workspace |
|---|---|---|---|---|---|---|---|
| briefing | voices, skeptic | each post | open | diverge | ideas built on each other by `#seq`, judgement deferred | new posts add no new idea | thread |
| debate | voices, skeptic | each post | open | converge | positions with their source, agreements | every question agreed and endorsed, or escalated after N exchanges | thread |

**rounds**: each seat states its position unseen, then all answer each other in the open;
repeated for what is still open. Fits many seats, or when independent views matter more than
speed; answers the herding of open talk. Slots: voices, skeptic. Seats read
`references/rounds.md`.

| name | who | wake | visibility | mode | output | exit | workspace |
|---|---|---|---|---|---|---|---|
| briefing | voices, skeptic | each post | open | diverge | ideas built on each other by `#seq`, judgement deferred | new posts add no new idea | thread |
| round k: positions | voices | at close | blind | diverge | one post per open question: position and source | every voice posted on every open question | thread |
| round k: rebuttal | voices, skeptic | each post | open | converge | replies naming the post they answer, agreements | every question agreed and endorsed, or N exchanges | thread |

Rounds repeat (k = 1, 2, 3 at most) for the questions still open; then the open ones escalate.

**proposals and synthesis**: each seat drafts a whole proposal unseen, one seat merges them,
the others review the merge. Fits a design or a document wanted whole rather than question by
question. Slots: proposers (writer), synthesizer (editor), skeptic. Seats read
`references/proposals-and-synthesis.md`.

| name | who | wake | visibility | mode | output | exit | workspace |
|---|---|---|---|---|---|---|---|
| briefing | proposers, synthesizer, skeptic | each post | open | diverge | ideas built on each other by `#seq`, judgement deferred | new posts add no new idea | thread |
| proposals | proposers | at close | blind | diverge | one full proposal each, sourced | every proposer posted | thread |
| synthesis | synthesizer | each post | open | converge | one merged proposal naming what it took from whom and what it dropped | the synthesis posted | thread, or document |
| review | proposers, skeptic | each post | open | converge | objections to the synthesis, then an agreement on it | the agreement endorsed, or N exchanges | thread |

**adversarial**: advocates make the case for each option unseen, critics attack in the open,
a judge rules. Fits a choice between known options where one is favoured too easily. Slots:
advocates (writer), critics, judge (gate), skeptic. Seats read `references/adversarial.md`.

| name | who | wake | visibility | mode | output | exit | workspace |
|---|---|---|---|---|---|---|---|
| briefing | advocates, critics, judge, skeptic | each post | open | diverge | ideas built on each other by `#seq`, judgement deferred | new posts add no new idea | thread |
| cases | advocates | at close | blind | diverge | the case for one option, sourced | every option has its case | thread |
| cross-examination | advocates, critics | each post | open | converge | an attack or a reply, each naming the claim it hits | N exchanges per option | thread |
| verdict | judge, skeptic | each post | open | converge | the verdict and its reasons as an agreement, a table when options are compared | the verdict endorsed by the skeptic | thread |

**auction**: seats bid unseen for the questions they would answer best, the winners draft,
all review. Fits many questions over seats of different expertise; keeps every seat off the
same question. Slots: bidders (writer), skeptic. Seats read `references/auction.md`.

| name | who | wake | visibility | mode | output | exit | workspace |
|---|---|---|---|---|---|---|---|
| briefing | bidders, skeptic | each post | open | diverge | ideas built on each other by `#seq`, judgement deferred | new posts add no new idea | thread |
| bids | bidders | at close | blind | diverge | per question: a bid (confidence 1-5, what the seat brings, its source) | every bidder bid | thread |
| drafts | bidders | each post | open | converge | an answer to each question won (the orchestrator posts the awards at the phase's open) | every awarded question answered | thread, or document |
| review | bidders, skeptic | each post | open | converge | objections, then agreements on the drafts | every question agreed and endorsed, or N exchanges | thread |

**tournament**: candidate answers enter unseen, then meet in pairs until one stands. Fits a
generative question with many possible answers (an approach, a name, a structure) and one
wanted. Slots: entrants (writer), judges (gate), skeptic. Seats read `references/tournament.md`.

| name | who | wake | visibility | mode | output | exit | workspace |
|---|---|---|---|---|---|---|---|
| briefing | entrants, judges, skeptic | each post | open | diverge | ideas built on each other by `#seq`, judgement deferred | new posts add no new idea | thread |
| entries | entrants | at close | blind | diverge | one candidate each, sourced | every entrant entered | thread |
| match k | judges, skeptic | each post | open | converge | per pairing (the orchestrator posts the bracket at the open): the winner and why, a table | every pairing of the bracket decided | thread |
| final | entrants, judges, skeptic | each post | open | converge | an agreement on the winner, naming what it takes from the others | the agreement endorsed | thread |

Matches repeat (k = 1, 2, …) on the winners until one candidate stands.

**Project presets.** A project may keep its own presets, saved after a custom run (section 9),
in `docs/<project>/brainstorm-protocols.md` in the aiview data home. **Read it only when it
exists**; absent, the six above are the catalogue. Present, its presets are offered beside the
six. Its format, one section per preset:

````markdown
# Brainstorm protocols

## <label>

<short description: what it does, when it fits>

slots: <slot id> (<kind>, when one), <slot id>, skeptic
reference: <the preset's reference it was built from, references/<preset>.md>

| name | who | wake | visibility | mode | output | exit | workspace |
|---|---|---|---|---|---|---|---|
| <phase> | <slot ids> | each post · at close | open · blind | diverge · converge | <shape> | <exit> | thread · document |

saved: <date>, from run <run id>
````

## 4. The setup message

**One message, everything recommended; one approval starts the run.** In it:

- **The protocol.** Every preset (the six, then the project's), each as its label and short
  description, the recommended one first and marked, with one line of why it fits this goal.
  A custom protocol may be the recommendation: shown first, its phase table in full, the
  closest preset it was built from named.
- **The slots filled.** Per slot of the recommended protocol, its seats: seat id, name,
  one line for its role, and one for its persona when it has one; the skeptic always.
- **The mandate defaults**: the strategy's other fields (section 5), each with its value.

The person approves, or edits any part. **An edit to the protocol is a custom protocol**:
built through the `interview` skill from the closest preset, asking only what differs, phase
by phase; the result goes back into one updated message. Other push-back is settled one
decision at a time through the `interview` skill. The approved strategy stays on the board.

## 5. The strategy

The board's first section under the human part: a `field: value` table, written as the
`orchestrate` skill's `references/charter.md` says, followed by the protocol's phase table.

| Field | Content | Recommended |
|---|---|---|
| goal | one line + the brief | from the ask, or the answer of section 1 |
| questions | the initial decisions rows, status open | from the goal, ordered as a tree |
| protocol | the label; `custom (from <preset>)` for a custom one; its phase table follows the strategy table | the one recommended in section 4 |
| seats | one row each, in the seat-row format below: seat id, its slot, its **role** in full, its **persona** when it has one, written as the `orchestrate` skill's `references/roles.md` says, and the events that wake it (`on`, the seats file's field): the skeptic `on: ["agreement"]`, so every agreement reaches it unmentioned; others none. The skeptic's role asks for the diagram or the table whenever a claim is about a flow, a structure or a comparison, and has it endorse no agreement on a comparison without its table | the protocol's slots filled, skeptic included |
| seat cap | the most seats | 4 under open floor, 9 otherwise |
| document | none, or the repository-relative path of the shared document seats edit section by section | none |
| evidence | a set, for all or per seat: `codebase`, `documents`, `web`, `connected`, or `none` | `codebase, documents` |
| experiments | yes · no; on yes, each seat its own sandbox outside the repository, only its recipe comes back | no |
| exchanges | N posts on one question before it escalates | 6 |
| budget | wall time and/or tokens, with each phase's share; on hit, close with what stands | 45 minutes |
| new questions | seats may raise them: yes · no | yes |
| arbiter | orchestrator · person | person |
| board | the brainstorm board's file, group, tags | this board |

**A seat row** defines the seat by named fields, never one free-text prompt: a name and a role,
always; a persona, optional:

| Field | Required | Says |
|---|---|---|
| role | yes | what: its slot and the slot's kind, its responsibility in the run, its rules, what it must never do, what it may touch |
| persona | no | who: background and expertise, what it values, its voice, what it notices first |

| seat id | slot | persona | role | on |
|---|---|---|---|---|---|
| operator | voices | ran the system in production for years; values what fails quietly and what it costs to recover; speaks plainly, with an incident behind each point; notices first what happens when a part is down | a voice: states and defends the operating view on each open question, every claim sourced; never drafts the decision for another seat, never edits a file | none |
| skeptic | skeptic | | the skeptic: endorses an agreement only when its reason holds and its sources are there; asks for the table or the diagram a comparison or a flow needs; never proposes an agreement of its own | agreement |

**The skeptic** is a slot of every protocol, fixed: it endorses agreements and checks sources.

**Evidence**, what a seat may read:

- `codebase`: the repository read-only, its conventions, git history and tests. **Each seat
  reads the project's conventions file (AGENTS.md or CLAUDE.md) first when one exists**, and
  cites the rule when an idea conflicts with it; a project without one runs the same.
- `documents`: the project's aiview documents, cited with their date.
- `web`: official docs, specifications, published packages, the version and date read.
- `connected`: the MCP sources the strategy names, and only those.
- `none`: reasoning alone.

**Every claim a seat posts names its source**: `file:line`, `#<doc id>`, URL and date, or a
recipe. The skeptic's sign-off checks the source is there.

## 6. Open the run

As the `swarm` skill's orchestrator side says: kind `brainstorm`, group the board's topic,
`--protocol <label>` (the strategy's protocol), `--document <path>` when the strategy names
one; one seat per strategy row, each seat's `slot` its row's slot and its `link` naming its
row in the strategy section.

## 7. Dispatch

Every seat at once, as the `orchestrate` skill says, **each on the plugin's `seat-runner` agent
(`subagent_type: "charrette:seat-runner"`, no `isolation`), never on a general agent.** Give
it web or MCP tools only when the strategy's evidence lists them for that seat. Each brief:

```markdown
Take seat `<seat id>` in run `<run id>` with the `swarm-brainstorm-runner` skill.

**Join**: `<the exact join command, --as included>`. **You**: `--as <group>/<seat id>` on every call.

**Your role**: <the row's role, in full>; your slot `<slot>`. <When the row has a persona: **Your persona**: <the row's persona, in full>.> They come from the row `<seat id>` in the strategy section of `<board file>`, aiview id `#<id>`, read through the aiview skill. **The protocol**: `<label>`; read the `swarm-brainstorm-runner` skill's `references/<protocol>.md` (a custom protocol: the reference of the preset it was built from, and the phase table under the strategy where it differs). **The questions**: its decisions rows with status open.

**Evidence**: <the strategy's evidence for this seat>. **Experiments**: <no | yes, in your own sandbox at <path>, outside the repository>. **You may edit**: <nothing | `<path>`, by section, in a phase whose workspace is the document, as your protocol reference says>.
```

## 8. While it runs

**Phase by phase, in the protocol's order**, as the `swarm` skill's orchestrator side says:
`phase open` with the row's name, `--blind` when its visibility is blind, `--who` its slots;
watch its exit; `phase close` when it is met or the phase's budget share is spent; then the
next row. A phase that hands out work (the awards of an auction, a tournament's bracket) has
its post made right after its `phase open`. A row that repeats (rounds, matches) opens again
only for what is still open. Listen to every event throughout. **You are the only writer of the
board; seats only debate.**

- **An agreement the skeptic endorsed**: its row `agreed`, `Source` the agreement's `#<seq>`;
  a table it names promoted into the row's section as posted;
  a diagram it names (seats post mermaid on the thread) promoted to *Diagrams* through the
  `write-diagrams` skill, its caption line above the fence as that skill says, then
  `aiview mermaid-check` with no warning; the human part refreshed.
- **A seat's brief lacks a name or a role** (`@orchestrator my brief lacks …`): answer it on
  the thread, the missing field given, before that seat's first phase opens.
- **A blind phase's posts** are judged after its close, never during.
- **N exchanges on one question without one**: an escalation. With `arbiter: orchestrator`,
  post the ruling and its reason on the thread; it stands only once the skeptic endorses it,
  and is marked `ruled (by orchestrator)` in the row and in *For you*. With `arbiter: person`,
  or a ruling the skeptic objects to: the row goes `for the person`, both sides written.
- **A new question from a seat**: a row, when `new questions: yes` and the budget allows.
- **The person, in chat** (never on the page): relay to a seat (`post "@<seat> …"`), interrupt
  (the `swarm` skill, orchestrator side), rule, or add a question.

## 9. Close

When the last phase closed, every question is settled, or the budget is hit: `close` the run,
the human part final, the debate log written (per question and phase: the posts that moved it,
the agreement verbatim). Then what is `for the person` goes through the `interview` skill, its
answers written on the board.

**A custom protocol that went well**: ask the person once whether to save it as a project
preset. On a yes, add its section (label, short description, slots, phase table, the date and
run id) to `docs/<project>/brainstorm-protocols.md` in the aiview data home, creating the file
with its `# Brainstorm protocols` title when it does not exist. On a no, nothing is written.
