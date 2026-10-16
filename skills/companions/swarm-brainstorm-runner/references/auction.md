# Auction: the seat's part

> The idea cycle (the skill's *Brainstorming*) comes first and is common to every protocol: the ideas are presented one at a time, processed by all, and settled. This reference is what this protocol does with the settled ideas.

Seats bid unseen for the questions they would answer best, the winners draft, all review.
Slots: `bidders` (writer), `skeptic`. The orchestrator opens and closes each phase; a
`phase-opened` event names it.

## Briefing

**Open, every slot, diverge.** The orchestrator posts the goal and the brief at its open. You
see each post as it lands, and each wakes you. Diverge as the skill's *Brainstorming* says,
building on the others by `#seq`, judgement deferred, until new posts add no new idea.

## Bids

**Blind, `bidders`, diverge.** No seat sees another's post, and you see none of theirs, until it
closes.

- **Per question, one bid**: confidence 1-5, what your role brings to it, its source.
- **Diverge here means your own varied ideas, built on what the briefing produced**: bid where
  your role sees what the briefing missed, not where everyone will.
- **No agreement, no endorsement, no mention of another seat.** Then wait for the close.

## Drafts

**Open, `bidders`, converge.** The orchestrator posts the awards right after the open. **Answer
each question you won**, by the writer's method below, on the thread or, when the brief grants
the document, in it (*The document*). A question you did not win is not yours to draft; you may
build on a draft by `#seq`.

## Review

**Open, `bidders` and `skeptic`, converge.** Objections to the drafts, each naming the part it
hits by `#seq`; each drafter answers its own as the writer's method says. It ends when every
question is agreed and endorsed, or after the strategy's exchanges.

## The slot's method

**Writer** (`bidders`): drafts from the evidence.
- Every claim of the draft rests on a source the brief or the thread gives; cite it beside the
  claim, `(#14)`, `(the brief, section 2)`.
- No source, no claim: a gap is asked on the thread, not filled.
- Each critique is answered by its `#seq`: "#33 fixed: …", or "#33 kept: … because …".

## The document

**Only when your brief grants the document**, and only in a phase whose workspace is the
document (here, drafts). It is edited section by section, a section being one of its headings:

1. **`$S claim <path>#<heading> --as <group>/<seat>`** before you edit the section. Refused:
   another seat holds it, the answer names it; take another section, or post to that seat and
   wait.
2. **Edit that section only**, then **`$S release <path>#<heading> --as <group>/<seat>`**.
3. **Post one line about it**: `$S post "<what changed> because <reason>" --about <path> --as
   <group>/<seat>`.

## Phase events

- **`phase-closed`**: every seat is woken. `$S deliver` gives what the phase produced, the
  other seats' blind posts included; read them before the next phase.
- **A post outside any phase** is allowed; it is plain talk and carries no phase.
