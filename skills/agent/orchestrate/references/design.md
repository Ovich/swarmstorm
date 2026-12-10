# The design

**What gets built, settled before any code**, in one document whose sections every task points
into. One format wherever a design is written: a plan's Design part (the `write-plan` skill), a run's
architecture phase on the board (`references/architecture-phase.md`), and a task swarm's short design
in its run document (the `task-swarm` skill). Written for an agent that
was not in the conversation: read alone, it gives every decision, its reason and every detail the
work needs. A section that does not apply is left out, and the header says which; a small
change's section is a sentence.

```markdown
## 1. Why, and why not
The problem and who feels it. Goals. Non-goals. Where a person sees the change, the
stories: id `US3`, the role, what they want, why, acceptance written as something observed.

## 2. Before and after
Existing code, cited `file:line`, then the after picture. New work has the after picture
only. A table of what replaces what.

## 3. Modules, after
The module map: who imports whom, and the imports that must not exist, grouped by product surface
in the product's words, as the `guide-screaming-architecture` skill says. Then one subsection per
deep module, as the `deepen-module` skill designs it: its usage (the complete code a caller
writes), the entry as signatures without bodies, what it hides, what stays outside, its
conditions held or broken, the gap from today.

## 4. Flows
One flow per kind of turn, as pseudo-code over the modules' entries (or a sequence, through the
`write-diagrams` skill), every failure branch on it:

    on place(order):
      quote = Pricing.quote(order.items)       # a module's entry, never its internals
      if quote.unavailable: refuse(order, quote.reason)   # every failure branch named
      Payments.charge(order.customer, quote.total)
        on declined: refuse(order, "payment declined")
      Orders.confirm(order, quote)

## 5. State and its writers
Where each piece of state lives, and every writer of it.

## 6. Failure modes
What breaks, and what the person sees.

## 7. What ran
The recipes the experiments handed back.

## 8. Decisions
| id | Decision | Depends on | Status | Source | Kind | Task |
The row core of the `interview` skill's `references/decisions.md`, ids and citations included,
plus `Kind` and `Task`. Kinds: purpose, module (with its state: new, deepened, interface change,
wiring, ui, schema), architecture, contract, clarification. Open questions are rows with status
open and an owner. A departure from a rule is a row naming what is owed for it.

## 9. Guides
The project's guides that apply: the shipped `guide-*` skills and the project's own under
`<repo>/.claude/skills/guide-*`. One row per guide, with the decision this design takes under it:
`guide-deepen-module`: `<X>` is the one entry point, `<Y>` stays hidden. A guide that applies and
has no decision yet is an open row in Decisions.
```

## The short form

A run's architecture phase and a task swarm's design use this form, never the nine sections: the
architecture, shown. On the board each part is a post, judged before the next; in a run document,
each part a section.

1. **Goal**: two or three lines: what changes, what is out.
2. **Architecture**: the module map as a diagram (through the `write-diagrams` skill): who imports
   whom, before → after when it changes, the imports that must not exist; grouped by product
   surface, as the `guide-screaming-architecture` skill says.
3. **Modules**: one post per deep module, as the `deepen-module` skill designs it: its usage (the
   code a caller writes), its entry as signatures without bodies, what it hides; a condition it
   breaks, one line.
4. **Flows**: the main flow as a sequence diagram or pseudo-code over the entries, the failure
   branches that matter on it.
5. **Decisions and guides**: each decision the work rests on, numbered `D<n>` with its reason; each
   guide that applies (the `guide-*` skills, shipped or the project's), one line with the decision
   taken under it.
6. **Open questions**: only if any, one line each, with a recommendation.

**A task quotes the entries it implements word for word**, and cites the decisions it carries
(on the board, the module's post `#<seq>`; in a plan or a run document, the decision `<topic>#D3`); an entry changed
later is a new decision.
