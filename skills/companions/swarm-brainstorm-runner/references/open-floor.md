# Open floor: the seat's part

> The idea cycle (the skill's *Brainstorming*) comes first and is common to every protocol: the ideas are presented one at a time, processed by all, and settled. This reference is what this protocol does with the settled ideas.

Free talk on every question at once, settled by agreement and the skeptic's endorsement. Slots:
`voices`, `skeptic`. The orchestrator opens and closes each phase; a `phase-opened` event names
it. Everything is on the thread; there is no document.

## Briefing

**Open, every slot, diverge.** The orchestrator posts the goal and the brief at its open. You
see each post as it lands, and each wakes you. Diverge as the skill's *Brainstorming* says,
building on the others by `#seq`, judgement deferred, until new posts add no new idea.

## Debate

**Open, every slot, converge.** Every question at once: positions with their source, answered
by `#seq` with the converge moves, agreements proposed when a question settles, endorsed by the
skeptic. A question that reaches the strategy's exchanges without an agreement escalates; the
orchestrator rules or hands it to the person.

- **Keep each post to one question**, `--about D<n>`, so the talk on one does not bury another.
- **With many seats the floor herds**: before you agree, check a dissent was answered, not
  outvoted.

## Phase events

- **`phase-closed`**: every seat is woken. `$S deliver` gives what the phase produced; read it
  before the next phase.
- **A post outside any phase** is allowed; it is plain talk and carries no phase.
