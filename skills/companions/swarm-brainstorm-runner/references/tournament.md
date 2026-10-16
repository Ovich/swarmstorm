# Tournament: the seat's part

> The idea cycle (the skill's *Brainstorming*) comes first and is common to every protocol: the ideas are presented one at a time, processed by all, and settled. This reference is what this protocol does with the settled ideas.

Candidate answers enter unseen, then meet in pairs until one stands. Slots: `entrants`
(writer), `judges` (gate), `skeptic`. The orchestrator opens and closes each phase; a
`phase-opened` event names it. Everything is on the thread; there is no document.

## Briefing

**Open, every slot, diverge.** The orchestrator posts the goal and the brief at its open. You
see each post as it lands, and each wakes you. Diverge as the skill's *Brainstorming* says,
building on the others by `#seq`, judgement deferred, until new posts add no new idea.

## Entries

**Blind, `entrants`, diverge.** No seat sees another's post, and you see none of theirs, until
it closes.

- **One candidate each**, sourced, by the writer's method below.
- **Diverge here means your own varied ideas, built on what the briefing produced**: the
  candidate your role would stand behind, unlike the obvious one.
- **No agreement, no endorsement, no mention of another seat.** Then wait for the close.

## Match k

**Open, `judges` and `skeptic`, converge.** The orchestrator posts the bracket right after the
open. **Per pairing, the judges decide the winner and why** by the gate's method below. It ends
when every pairing of the bracket is decided. Matches repeat on the winners until one candidate
stands; entrants read, and post only when mentioned.

## Final

**Open, `entrants`, `judges` and `skeptic`, converge.** An agreement on the winner, naming what
it takes from the other candidates by `#seq`. It ends when the skeptic endorses it.

## The slots' methods

**Writer** (`entrants`): drafts from the evidence.
- Every claim of the candidate rests on a source the brief or the thread gives; cite it beside
  the claim, `(#14)`, `(the brief, section 2)`.
- No source, no claim: a gap is asked on the thread, not filled.
- Each critique is answered by its `#seq`: "#33 fixed: …", or "#33 kept: … because …".

**Gate** (`judges`): checks each candidate of a pairing against each rule.
- **The decision is a table**, one row per claim and rule, a column per candidate:

  ```
  | claim | rule | candidate A | candidate B | reason |
  |---|---|---|---|---|
  | 1 | every claim has a source | pass | block | B's "fast" has no measure |
  | 2 | fits the brief's constraint | pass | pass | |
  ```
- **One block counts against** the candidate; the reason says what would pass it.
- **Never a one-paragraph winner**: a gate with no table has not checked.

## Phase events

- **`phase-closed`**: every seat is woken. `$S deliver` gives what the phase produced, the
  other seats' blind posts included; read them before the next phase.
- **A post outside any phase** is allowed; it is plain talk and carries no phase.
