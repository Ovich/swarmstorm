# Protocol: council

Seats answer the same questions blind, review each other's answers masked, revise, and a chairman
who wrote none of them synthesizes one answer, the dissent kept beside it. Out: per question, the
answer with its confidence and sources, the dissent, the masked answers with their aggregate rank,
and at the close which viewpoint wrote which.

**Runs on** a brainswarm (the `brainswarm` skill). **Fits** a question with an answer to judge (a
decision, a diagnosis, an estimate, a verdict) where herding is the risk; questions to argue out,
a skeptic endorsing, are a debate's. Ideas wanted on
one question while other work goes on, the answer an input and not the decision: `light.md`, beside
this file, and nothing below.

**The loop**: after the first `review`, cycle `revise` → `review`; goal (recommended) a `revise`
in which no answer changes, which goes straight to `synthesis`; cap 0 (answer, review, synthesis),
1 or more when the stakes call for revising. At most cap + 1 reviews.

**Record**: `documents.md`, read before writing it. Swarm kind `brainstorm`. **Seats**:
`seats.md`, read before writing the strategy's seats.

## Masking

**No seat id, role or post may tie a councillor to its answer**: every post reaches every seat
under its name, and the roster shows each role.

- **Neutral seats**: councillors `c1` … `c<n>`, each with the role `councillor` in the seats file;
  the chairman `chairman`. A councillor's role prompt goes into its own brief alone. **The record
  and the dossier name no viewpoint until the close**: no role prompt, no protocol change whose
  reason names one.
- **The sealed file** (`documents.md`) holds the full strategy with every role prompt and the key
  (per question, letter → seat); named in a handoff brief, so a fresh orchestrator can brief and
  unmask, and in no seat's brief.
- **Private files**: answers, reviews, revisions and check notes go to `<private>/<seat>-<answer |
  review | check>-<round>.md`, `<private>` a folder you make for the run beside the record in the
  data home. Every councillor's brief names it and replaces the brief's *Posts* line with:
  `**Posts**: answers, reviews, revisions and check notes go to your private files as each phase
  message names them, never on the thread; you open no other seat's file; those are the only
  files you write, a notice or a question going on the thread inline.` The chairman's brief never
  names `<private>`; it writes its posts to its own folder.
- **The thread**, replacing the brief's *The thread* paragraph for councillors: a councillor posts
  only a notice of a file it saw, a question to `@orchestrator`, or `@orchestrator back <phase>:
  <reason>`, none naming, defending or hinting at a letter. Its `doing` names the step, never
  content (`reviewing Q1`).
- **A seat that saw another's file** says so on the thread before its `done`; that phase's work of
  it is left out of the ranks (a review) or marked (an answer), the record saying so.
- **You alone read the private files and post them masked**: per question, the answers shuffled
  and lettered A, B, C…, each question shuffled apart; a letter stays with its answer through
  every round. Strip only what names the author (a seat id, a viewpoint's name, "as the …"), never
  content or wording.
- **Between phases, the order departs from the `brainswarm` skill's `references/orchestrator.md`**
  (*phase first, then the record*): at `all-done`, read the private files, post them masked, write
  the record, then open the next phase naming the posts' `#seq`. A `done` that wakes you with `no
  post since` is checked against the seat's private file, not the thread.

## Strategy, beyond the shared fields

| Field | Content | Recommended |
|---|---|---|
| questions | each with the form of its answer: one option of a list, yes or no with its conditions, a number with its range, a cause | 1 to 3 |
| seats | the councillors, each a viewpoint that would answer differently, and the chairman (fixed) | 3 to 5 councillors, reconsidered against the viewpoints the questions need |
| models | `same`: every seat on the charter's model; `mixed`: councillors on different models the dispatch offers, the chairman on the strongest | `same` |
| check | `yes`: councillors endorse the synthesis or note what it dropped; `no` | `yes` |

## Phases

Each phase opens `--for` the seats that act in it; what it asks of them is its message (*Phase messages*).

| Phase | Who | May not | You, after |
|---|---|---|---|
| **1 answer** (blind) | councillors | read the thread or another seat's file; hedge every way in place of a confidence | mask the answers; one post per question, `--about Q<n>` |
| **2 review** (masked) | councillors | rank, name or hint at its own; reward length; rank an unsourced claim above a sourced one | per question, one table (each letter, its mean rank, how many put it first), each letter's critiques masked below, `--about Q<n>`; then `revise` while the loop allows, else `synthesis` |
| **3 revise** | councillors | switch to another answer without naming the critique that moved it | the changed answers masked under their letters; `review` naming each letter's latest version, or `synthesis` when none changed |
| **4 synthesis** | chairman | add a claim no answer or source holds; average the dissent away; follow the ranking against the evidence without saying why; ask who wrote what | — |
| **5 check** | councillors | reopen its answer; propose a new one | the notes judged, masked; those that stand go to the chairman in `synthesis` reopened `--for chairman` for one fix, `check` not run again; then unmask |

- **The chairman writes no answer and no review**, reads only masked material, is never told the
  key, and weighs a review as it weighs an answer, by its sources.
- **Length earns nothing**: an answer is weighed on its claims and their sources; a judge that
  rewards the longer one is the council's known bias.
- **The rank informs the synthesis, never decides it**: departing from the first-ranked answer is
  said, with why.
- **A councillor silent past the phase's share**: the phase goes on without it, the record saying so.

## Close

After `check` and its fix (or `synthesis`, with `check: no`): the record's answers section filled
from the synthesis as checked, then the council unmasked from the sealed file at its end, each
letter's seat and role.

## Phase messages

`<private>` and `<seat>` stay literal (each councillor fills them from its brief); the rest is filled in.

| phase | text |
|---|---|
| answer | `Blind: per question, your answer in its form, then your reasoning with sources, your confidence (high · medium · low) and what would change it, in <private>/<seat>-answer-1.md; read neither the thread nor another seat's file; then done answer.` |
| review | `Round <n> of <cap + 1>. Masked answers: <Q1: $T swarm read <seq> …>. Per question, every answer but your own (the one matching your file): its strongest point, its weakest with its source, then your ranking of them, best first, one line why each; never say which is yours; length earns nothing. In <private>/<seat>-review-<n>.md; then done review.` |
| revise | `Revise <n> of <cap>. Ranks and critiques: <Q1: $T swarm read <seq> …>. Per question, your own answer: each critique of it taken or declined with why, then the whole answer, or unchanged; a switch to another answer names the critique that moved you. In <private>/<seat>-answer-<n+1>.md; then done revise.` |
| synthesis | `Per question, from <Q1: $T swarm read <seq> …>: the council's answer in its form, its confidence, where the council agreed (letters), the dissent with its strongest argument (letters), what would change it, each claim sourced; post --about Q<n>, ending @orchestrator, then done synthesis.` |
| synthesis again | `again: the notes that stood, masked: <Q1: $T swarm read <seq> …>. One fix: the whole synthesis of each question they touch, a misstatement corrected, a dropped point restored as dissent; post --about Q<n>, ending @orchestrator, then done synthesis.` |
| check | `Synthesis: <Q1: $T swarm read <seq> …>. Per question: endorse, or at most 2 notes, a point dropped or misstated, quoted, with its source, in <private>/<seat>-check-1.md; then done check.` |
