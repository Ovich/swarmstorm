# Rounds: the seat's part

> The idea cycle (the skill's *Brainstorming*) comes first and is common to every protocol: the ideas are presented one at a time, processed by all, and settled. This reference is what this protocol does with the settled ideas.

Each seat states its position unseen, then all answer each other in the open; repeated for what
is still open. Slots: `voices`, `skeptic`. The orchestrator opens and closes each phase; a
`phase-opened` event names it. Everything is on the thread; there is no document.

## Briefing

**Open, every slot, diverge.** The orchestrator posts the goal and the brief at its open. You
see each post as it lands, and each wakes you. Diverge as the skill's *Brainstorming* says,
building on the others by `#seq`, judgement deferred, until new posts add no new idea.

## Round k: positions

**Blind, `voices`, diverge.** No seat sees another's post, and you see none of theirs, until it
closes.

- **One post per open question**: your position and its source, from your role and your
  evidence alone.
- **Diverge here means your own varied ideas, built on what the briefing produced**: take the
  angle your role sees that the briefing left open, not a summary of the briefing.
- **No agreement, no endorsement, no mention of another seat.** Then wait: nothing from the
  other seats comes before the close.
- **The skeptic does not post**; it reads, and speaks when mentioned.

## Round k: rebuttal

**Open, `voices` and `skeptic`, converge.** At its open `$S deliver` gives every voice's blind
positions: read them all first.

- **Answer each position that differs from yours** by its `#seq`, with a converge move.
- **Where the positions already agree**, propose the agreement naming them.
- **It ends** when every question is agreed and endorsed, or after the strategy's exchanges.

**Rounds repeat** (at most three) on the questions still open: in round 2 and 3 your blind
position may change, and says what moved it (`#<seq>` of the rebuttal). After the last, what is
open escalates.

## Phase events

- **`phase-closed`**: every seat is woken. `$S deliver` gives what the phase produced, the
  other seats' blind posts included; read them before the next phase.
- **A post outside any phase** is allowed; it is plain talk and carries no phase.
