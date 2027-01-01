# A project protocol, or a project template

**What a project keeps for its own runs is a project skill, `protocol-<name>`**, in the folder the
project uses for local skills (`.claude/skills/` when it has none). Written on the person's yes,
from a run they approved (on `keep: now`, from the settled strategy): its configuration kept,
everything particular to that run (a one-off input, an example written for that reader) left out.

**First look for a `protocol-*` skill (or an older `brainswarm-*` one) covering this kind of
work**: grow it, never a second one. An older `brainswarm-<name>` grown here is renamed
`protocol-<name>` on the person's yes.

## Created with the person, through the `interview` skill

From the approved run's strategy, dossier and record, else the settled strategy; each answer
written into the skill as it lands, shown before the next question.

1. **Protocol or template**: new phases make a protocol; the same phases with inputs filled make
   a template over the protocol named.
2. **The scope and name**: the kind of work, as wide as it recurs; `protocol-<name>` and its
   description's trigger.
3. **What is fixed and what is left to each ask**: per strategy field, the value kept and why.
4. **The seats**: each kept, renamed or added, its persona and effort.
5. **The interview the next run opens with**: the questions, in order.
6. **What this run taught**: each lesson a rule of the skill, or left in the dossier as particular
   to this run.

Then the skill shown whole, written on the person's yes, and its path handed over; the next run
of this kind starts from it.

## The skill

```markdown
---
name: protocol-[name]
description: "Use when [the kind of work] is to be done by [a brainswarm | a task swarm | a plan run]: [the protocol `<protocol>`'s template | a protocol of this project], [what it produces]. Not for [the neighbouring work]."
---

# Protocol [template]: [label]

**A [template of the `orchestrate` skill's `<protocol>` protocol | protocol]**, owned by this project: load the `orchestrate` skill and the kind's skill that runs it ([`brainswarm` | `task-swarm` | `orchestrate-plan`]); this file [fills the protocol's inputs and never changes its phases | is the protocol's `protocol.md`]. The run's dossier and record go to aiview, never here.

[the template's or the protocol's sections, below]
```

A protocol's `SKILL.md` is its `protocol.md`; its other files (`documents.md`, `seats.md`) sit
beside it.

## A protocol

Its own phases, usually grown from one run's tuned proposal. Its `SKILL.md` holds: what goes in
and comes out, one paragraph; the kinds it runs on; the charter fields it adds, each with its
recommended value; **the loop** (cycle, proposed goal, cap) or that it has none; the phase table
(phase, who, may, may not, the orchestrator after); the rules of every phase; one phase message
per phase, each saying every seat's part; the orchestrator's duties it adds. Beside it:

- **`documents.md`**: its record (its own template, or another skill's board it writes) and, when
  the topic will run more than once, its dossier: each a skeleton to copy, its sections the
  protocol's, and who reads which.
- **`seats.md`**, when it has default seats: per seat its function, effort, what it owns, what it
  answers in the brief, what it never reads; a seat's parts are what the phase messages ask of it.

## A template

One use of a protocol, the plugin's or the project's, kept because it worked and will run again;
it fills the protocol's inputs, never changes its phases or rules. It holds:

- **When**: the kind of work, and what the person must hand over.
- **The strategy**: every field it fixes, its value and why; the fields left to the ask.
- **The seats**: each default seat renamed with a persona for this work, and any added, with its
  persona, effort and the phases it acts in.
- **The interview**: the questions for the person before the first run, in order.
- **The documents**: the sections it adds inside the protocol's dossier (an input, a seat), never
  new ones.
- **The output**: its skeleton, slots, length, tone and altitude.
- **What the orchestrator watches**: the failures this kind of work is prone to.

**A template names no person**: their facts, readers and preferences go into the dossier.

## A change to the plugin's protocol

A rule every project would want, learnt in a project run, goes into the plugin's protocol (the
`orchestrate` skill's `references/protocols/`) in the swarmstorm repository, in terms every project
has, never as a project skill.
