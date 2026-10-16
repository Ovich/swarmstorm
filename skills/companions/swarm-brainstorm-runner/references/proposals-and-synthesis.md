# Proposals and synthesis: the seat's part

> The idea cycle (the skill's *Brainstorming*) comes first and is common to every protocol: the ideas are presented one at a time, processed by all, and settled. This reference is what this protocol does with the settled ideas.

Each seat drafts a whole proposal unseen, from the harvested ideas, one seat merges them, the others review the merge.
Slots: `proposers` (writer), `synthesizer` (editor), `skeptic`. The orchestrator opens and
closes each phase; a `phase-opened` event names it.

## Briefing

**Open, every slot, diverge.** The orchestrator posts the goal and the brief at its open. You
see each post as it lands, and each wakes you. Diverge as the skill's *Brainstorming* says,
building on the others by `#seq`, judgement deferred, until new posts add no new idea.

## Harvest

**Open, `synthesizer`, converge.** No idea from the briefing is lost. The synthesizer posts the
**idea table**: one row per distinct idea of the briefing, the posts that carried it (`#seq`),
and its status, `open` at first. When the brief grants a file for the ideas, the table is written
there too, so the run's ideas outlive it. The others read it and post only to add an idea the
table missed, by `#seq`.

| idea | posts | status |
|---|---|---|
| <the idea in one line> | #12, #15 | open |

**The table stays the run's ledger.** Writers say which rows their proposal uses. The synthesis
gives every row its end: `kept`, `merged into <row>`, or `dropped: <reason> (#seq)`. At the
run's end the synthesizer posts the table once more, every row settled; a dropped idea worth
another use says so.

## Proposals

**Blind, `proposers`, diverge.** No seat sees another's post, and you see none of theirs, until
it closes.

- **One full proposal each**, written by the writer's method below.
- **Diverge here means your own varied ideas, built on what the briefing produced**: the
  proposal your role would make, not the briefing's average.
- **No agreement, no endorsement, no mention of another seat.** Then wait for the close.

## Synthesis

**Open, `synthesizer`, converge.** At its open `$S deliver` gives every proposal: read them all.
The synthesizer posts one merged proposal by the editor's method below, on the thread or, when
the brief grants the document, in it (*The document*). The others read, and post only when
mentioned.

## Review

**Open, `proposers` and `skeptic`, converge.** Objections to the synthesis, each naming the part
it hits by `#seq`; the synthesizer answers them as the writer's method says. It ends on an
agreement on the synthesis, endorsed by the skeptic, or after the strategy's exchanges.

## The slots' methods

**Writer** (`proposers`): drafts from the evidence.
- Every claim of the draft rests on a source the brief or the thread gives; cite it beside the
  claim, `(#14)`, `(the brief, section 2)`.
- No source, no claim: a gap is asked on the thread, not filled.
- Each critique is answered by its `#seq`: "#33 fixed: …", or "#33 kept: … because …".

**Editor** (`synthesizer`): merges what was proposed and agreed.
- Takes only parts a proposal, an agreement or an unanswered build carries; **never invents** a
  word of content.
- Names, for each part, the posts it comes from: "part 2: #21 + #24, agreed #31".
- Says what it dropped, and the post that dropped it.

## The document

**Only when your brief grants the document**, and only in a phase whose workspace is the
document (here, synthesis). It is edited section by section, a section being one of its
headings:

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
