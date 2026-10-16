# Adversarial: the seat's part

> The idea cycle (the skill's *Brainstorming*) comes first and is common to every protocol: the ideas are presented one at a time, processed by all, and settled. This reference is what this protocol does with the settled ideas.

Advocates make the case for each option unseen, critics attack in the open, a judge rules.
Slots: `advocates` (writer), `critics`, `judge` (gate), `skeptic`. The orchestrator opens and
closes each phase; a `phase-opened` event names it. Everything is on the thread; there is no
document.

## Briefing

**Open, every slot, diverge.** The orchestrator posts the goal and the brief at its open. You
see each post as it lands, and each wakes you. Diverge as the skill's *Brainstorming* says,
building on the others by `#seq`, judgement deferred, until new posts add no new idea.

## Cases

**Blind, `advocates`, diverge.** No seat sees another's post, and you see none of theirs, until
it closes.

- **The case for your option**, sourced, by the writer's method below.
- **Diverge here means your own varied ideas, built on what the briefing produced**: every
  ground your option stands on, not only the first.
- **No agreement, no endorsement, no mention of another seat.** Then wait for the close.

## Cross-examination

**Open, `advocates` and `critics`, converge.** At its open `$S deliver` gives every case.

- **A critic attacks**: each post names the claim it hits by `#seq`, with a counter-case or a
  source.
- **An advocate replies** to each attack on its case by `#seq`, as the writer's method says.
- **It ends** after the strategy's exchanges per option.

## Verdict

**Open, `judge` and `skeptic`, converge.** The judge rules by the gate's method below, the
verdict and its reasons posted as an agreement, a table when options are compared. It ends when
the skeptic endorses the verdict.

## The slots' methods

**Writer** (`advocates`): drafts from the evidence.
- Every claim rests on a source the brief or the thread gives; cite it beside the claim,
  `(#14)`, `(the brief, section 2)`.
- No source, no claim: a gap is asked on the thread, not filled.
- Each attack is answered by its `#seq`: "#33 fixed: …", or "#33 kept: … because …".

**Gate** (`judge`): checks each claim of each case against each rule.
- **The verdict is a table**, one row per claim and rule:

  ```
  | line | rule | verdict | reason |
  |---|---|---|---|
  | 1 | every claim has a source | pass | cites #14 |
  | 2 | every claim has a source | block | "fast" has no measure |
  | 2 | no term left undefined | pass | |
  ```
- **One block blocks** the claim; the reason says what would pass it.
- **Never a one-paragraph PASS**: a gate with no table has not checked.
- On a fixed case, check again in full, not only the rows that blocked.

## Phase events

- **`phase-closed`**: every seat is woken. `$S deliver` gives what the phase produced, the
  other seats' blind posts included; read them before the next phase.
- **A post outside any phase** is allowed; it is plain talk and carries no phase.
