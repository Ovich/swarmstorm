# The walkthrough

**The interview turned the other way**: you explain a document awaiting the person's approval one unit at a time, the person answering understood, need more or disagree after each. **Read-only**: it never changes the document and decides nothing; it closes in chat and the caller writes (*The hand-over*). The interview's discipline holds. Several documents walk in one sequence, each with its own table in its own log.

## Cutting the units

**Units are the document's own parts in order**, one too long for a screen split along its sub-parts; never a cut you invent. For plans: several plans, one unit each; one plan, one per phase; a single phase, one per deep module, else one per story. A unit's decisions are the `D<n>` its text cites, nothing inferred. Say the count first: "five parts, one at a time".

## The explanation

**The first explanation fits one screen: a picture first when the unit has a structure, a flow or options** (a diagram, a sketch, or the `point-at` skill on a prototype), then 150 to 200 words or one table. Detail waits for need more; a wall of text gets "understood" just to pass.

- **In the person's terms**: what the unit builds or changes, what it does for them, what it rests on.
- **Every claim traced to its id** (a `D<n>`, a story, a `file:line`).
- **A unit resting on a decision disagreed with earlier in the walk** gets one sentence, "this part assumes D3, which you disagreed with", and the walk goes on, nothing changed.

## The question

**Through the harness's multiple-choice tool** (Claude Code: `AskUserQuestion`), one question with four options: *understood*, *need more*, *disagree*, *stop here*. **With no such tool, one that cannot carry four options or a multi-select, or when unsure, one line closes the explanation:**

```text
1 understood · 2 need more · 3 disagree · 4 stop
```

A number or the words, read as the tool's answer would be.

- **Need more naming no part**: the unit's parts (sub-parts, decisions, steps) as a multi-select, four per question, the next four in a second question of the same call; through the line, the parts numbered, "pick any, e.g. 1, 3".
- **Free text, or an interrupted question**: need more on what it names.
- **Stop**: *stop here*, or the free text "stop", "enough" or "later", ends the walk.
- **Disagree**: note the person's words (asked for in one line if none came) and go to the next unit.
- **After a need more is answered, ask again**; a unit's answers chain.
- **After a stop**: the log stays as it stands, each unit not reached keeping its row with *Answers* empty; close the card and hand over the three lists so far. The caller still asks where to keep the questions.

## The evidence ladder

**Need more starts on the decision row the part rests on and its reason**, cited by `D<n>` and source. If that does not answer, take the rung the question calls for:

| The question | The rung | Cited with |
|---|---|---|
| "What is it, concretely?" | a real example from the project's recorded data, read offline, the interview's `experiments` option asked first | the file read and what it shows |
| "How does it decide?" | the project's code | `file:line` |
| "What does the provider or the specification say?" | the outside reference: third-party docs, a specification, an upstream source a submodule holds | the pinned commit, the snapshot date of a docs scrape, or a live page's URL and the date read |

A question fitting none climbs them in order, **then something to see**: a sketch (the `sketch` skill), or the `point-at` skill on a prototype for a screen. **Stop at the first rung that answers.**

- **A fact not in the repository or the recorded data**: say so, never invent it; it goes on the disagreements list as an open point.
- **A fact filling a gap in the document**: the facts list.
- **A fact contradicting a decision**: the disagreements list, "fact contradicts D5", with its evidence; an outside reference disagreeing with the code, both cited.
- **Still need more after the last rung**: its chain ends on *need more*, and the approval names it.

## The hand-over

**The walk closes in chat, per document, every item naming its `W<n>`:**

1. **The table's rows** (*The table*), for the caller's interview log.
2. **Disagreements**: the person's words, or a contradicting fact with its evidence; the decision ids concerned.
3. **Questions asked**, each with its answer.
4. **Facts the document lacked**, each with its source (`file:line`, the recorded data read, the formula) and the section it belongs to.

**The caller** writes the rows and the facts, opens the approval on the disagreements, and asks once where to keep the questions: one question for the whole list, the options an existing document, a new one (the `technical-writing` skill), the plan's own sections, or nowhere, the recommendation marked; for a plan, the `write-plan` skill's step 9.

## The table

**This file owns the format.** Under the document's interview log, a heading with the walk's date, its opening line, one row per unit:

```text
### Walkthrough 2026-03-14

Understanding, not approval: the defaults are confirmed only at the approval.

| id | Unit | Decisions | Answers | Parts asked about |
|---|---|---|---|---|
| W1 | Phase 1 · build | D1, D3, D4 | need more → understood | how D3 cuts a single phase |
| W2 | Phase 2 · verify | D5, D9 | disagree | |
| W3 | Phase 3 · release | D2, D7 | | |
```

- **id**: `W1`, `W2`…, from `W1` in each table.
- **Decisions**: the `D<n>` the unit's text cites, comma-separated.
- **Answers**: in order, joined by ` → `, each `understood`, `need more` or `disagree`; the last counts. Empty for a unit not reached or stopped before its answer.
- **Parts asked about**: what need more named or picked; empty if none.

**A second walk adds a new table below, never edits an earlier one**; the last table is the current one.

## The pending card

**One aiview card per walked document for the whole walk**, opened before the first unit, `$T aiview` as the `aiview` skill sets it:

```sh
ID=$($T aiview pending add "<document>" --label "walkthrough" --note "<N> units, one at a time" --json)
# the walk
$T aiview pending done "#<id from the json above>"
```

No verb updates a card: progress ("part 2 of 5") is said in chat. **Close it on every path**: the end, a stop, an abandoned or failed walk.

## Understanding, not approval

**Understood means the explanation landed**: never agreement, a confirmed default or a changed status. Every `agent default` is still asked at the approval; the table's opening line says so.
