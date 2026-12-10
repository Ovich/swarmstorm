# Protocol: council

Several seats answer the same questions blind, review each other's answers masked, revise, and a
chairman who wrote none of them synthesizes one answer, the dissent kept beside it. Out: per
question, the council's answer with its confidence and sources, the dissent, the masked answers
with their aggregate rank, and, at the close, which viewpoint wrote which.

**Runs on** a brainswarm (the `brainswarm` skill).

**Against debate**: a debate argues on the thread to agreement, each seat seeing who said what as
it goes. A council keeps each answer independent until it is written and each judgment blind to
its author, so no seat anchors on the first post or defers to a role. It fits a question with an
answer to judge (a decision, a diagnosis, an estimate, a verdict) where herding is the risk; a
debate fits questions that need arguing out, a skeptic endorsing.

**The loop**: after the first `review`, cycle `revise` → `review`, as the strategy's `loop` says;
goal (recommended) a `revise` in which no answer changes; cap 0, the standard council (answer,
review, synthesis), 1 or more when the stakes call for revising. So a run has cap + 1 reviews at
most, each revise re-ranked by the review after it; a `revise` in which no answer changed ends
the loop early, straight to `synthesis`.

**Record**: its own (`documents.md`, read before writing it), each seat's `link`. Swarm kind
`brainstorm`. **Seats**: `seats.md`, read before writing the strategy's seats.

## Masking

**The board cannot hide an author**: every post reaches every seat under its name, and the
roster shows each seat's role. So no seat id, role or post may tie a councillor to its answer.

- **Neutral seats**: the councillors are `c1` … `c<n>`, each with the role `councillor` in the
  seats file; the chairman is `chairman`. A councillor's role prompt goes into its own brief
  alone. **The record and the dossier name no viewpoint until the close**: no role prompt, and
  no protocol change whose reason names one.
- **The sealed file** (`documents.md`) holds what must survive yet stay hidden: the full
  strategy with every role prompt, and the key (per question, letter → seat). It is named in a
  handoff brief, so a fresh orchestrator can brief and unmask, and in no seat's brief.
- **Private files**: answers, reviews, revisions and check notes go to `<private>/<seat>-<answer |
  review | check>-<round>.md`, `<private>` a folder you make for the run beside the record in the
  data home, outside the repository. Every councillor's brief names it and replaces the
  brainswarm brief's *Posts* line with: `**Posts**: answers, reviews, revisions and check notes
  go to your private files as each phase message names them, never on the thread; you open no
  other seat's file; those are the only files you write, a notice or a question going on the
  thread inline.` The chairman's brief never names `<private>`; it writes its posts to its own
  folder. **The phase messages keep `<private>` and `<seat>` literal**: every seat reads them,
  and each councillor fills them in from its brief.
- **A seat that saw another's file** says so on the thread before its `done`; that phase's work
  of it is left out of the ranks (a review) or marked (an answer), the record saying so.
- **The thread**: a councillor posts nothing on it that names, defends or hints at a letter: no
  answer, no reply to a critique. It posts only a notice of a file it saw, a question to
  `@orchestrator`, or `@orchestrator back <phase>: <reason>`, each naming no letter. Its `doing`
  names the step, never content (`reviewing Q1`). The brief's *The thread* paragraph is replaced
  with these rules.
- **You alone read the private files and post them masked**: per question, the answers in a
  shuffled order, lettered A, B, C…, each question shuffled apart so one letter tells nothing of
  another; a letter stays with its answer through every round. Masking strips only what names the
  author (a seat id, a viewpoint's name, "as the …"), never content or wording.

**The order between phases departs from the `brainswarm` skill's `references/orchestrator.md`** (*phase first, then the
record*): at `all-done`, read the private files, then the masked posts and the record, then
open the next phase naming the posts' `#seq`, so a seat reading the record at the phase's start
finds them. A `done` that wakes you with `no post since` is checked against the seat's private
file, not the thread.

## Strategy, beyond the shared fields

| Field | Content | Recommended |
|---|---|---|
| questions | each with the form of its answer: one option of a list, yes or no with its conditions, a number with its range, a cause | 1 to 3 |
| seats | the councillors, each a viewpoint that would answer differently, and the chairman (fixed) | 3 to 5 councillors, reconsidered against the viewpoints the questions need |
| models | `same`: every seat on the charter's model; `mixed`: the councillors on different models the dispatch offers, the chairman on the strongest | `same` |
| check | `yes`: the councillors endorse the synthesis or note what it dropped; `no` | `yes` |
| budget | as shared | 30 minutes |

## Phases

Every phase opens `--for` the seats that act in it, the others never woken.

| Phase | Who | May | May not | You, after |
|---|---|---|---|---|
| **1 answer** (blind) | councillors | per question, the answer in its form first, then the reasoning, each claim with its source, the confidence (high · medium · low) and what would change it; in its private file | read the thread or another seat's file; hedge every way in place of a confidence | mask the answers; one post per question, `--about Q<n>` |
| **2 review** (masked) | councillors | per question, for every answer but its own (the one matching its private file): its strongest point, its weakest with the source that shows it; then its ranking of those answers, best first, one line of why each; in its private file | rank, name or hint at its own answer; reward length; rank an unsourced claim above a sourced one | per question, one table: each letter, its mean rank, how many reviewers put it first; below it each letter's critiques, masked; posted `--about Q<n>`; then `revise` while the loop allows, else `synthesis` |
| **3 revise** | councillors | its own answer again: each critique of it taken or declined with why, then the whole answer, or `unchanged`; in its private file | switch to another answer without naming the critique that moved it | the changed answers masked under their letters, posted; `review` again, naming each letter's latest version, or, when no answer changed, `synthesis` |
| **4 synthesis** | chairman | per question, from the masked answers, reviews, ranks and revisions: the council's answer in its form, its confidence, where the council agreed (the letters), **the dissent** (each minority position with its strongest argument and its letters, never averaged away), what would change the answer, each claim with its source; posted `--about Q<n>` | add a claim no answer or source holds; follow the ranking against the evidence without saying why; ask who wrote what | the synthesis on the record |
| **5 check** | councillors | per question, `endorse`, or at most 2 notes: a point the synthesis dropped or misstated, quoted, with its source; in its private file | reopen its answer; propose a new one | the notes judged, masked; those that stand go to the chairman in `synthesis` reopened `--for chairman`, one fix, a dropped point restored as dissent, `check` not run again; then unmask: the key and the roles into the record |

## In every phase

- **The chairman writes no answer and no review**, reads only the masked material and is never
  told the key; it weighs a review as it weighs an answer, by its sources.
- **Length earns nothing**: an answer is weighed on its claims and their sources. A judge that
  rewards the longer answer is the council's known bias.
- **The rank informs the synthesis and never decides it**: the synthesis follows the evidence,
  and says why when it departs from the first-ranked answer.
- **A councillor silent past its share** is mentioned with what it owes; past the phase's share
  the phase goes on without it, the record saying so.

## Close

After `check` and its fix (or `synthesis`, with `check: no`): the record's answers section
filled from the synthesis as checked, then, at its end, the council unmasked from the sealed
file: each letter's seat and role, so the person sees which viewpoint held which answer.

## Phase messages

`<private>` and `<seat>` stay literal; the rest is filled in.

| phase | text |
|---|---|
| answer | `Blind: per question, your answer in its form, then your reasoning with sources, your confidence and what would change it, in <private>/<seat>-answer-1.md; read neither the thread nor another seat's file; then done answer.` |
| review | `Round <n> of <cap + 1>. Masked answers: <Q1: $T swarm read <seq> …>. Per question, every answer but your own (the one matching your file): its strongest point, its weakest with its source, then your ranking of them, best first, one line why each; never say which is yours; length earns nothing. In <private>/<seat>-review-<n>.md; then done review.` |
| revise | `Revise <n> of <cap>. Ranks and critiques: <Q1: $T swarm read <seq> …>. Per question, your own answer: each critique of it taken or declined with why, then the whole answer, or unchanged; a switch to another answer names the critique that moved you. In <private>/<seat>-answer-<n+1>.md; then done revise.` |
| synthesis | `Per question, from <Q1: $T swarm read <seq> …>: the council's answer in its form, its confidence, where the council agreed (letters), the dissent with its strongest argument (letters), what would change it, each claim sourced; post --about Q<n>, ending @orchestrator, then done synthesis.` |
| synthesis again | `again: the notes that stood, masked: <Q1: $T swarm read <seq> …>. One fix: the whole synthesis of each question they touch, a misstatement corrected, a dropped point restored as dissent; post --about Q<n>, ending @orchestrator, then done synthesis.` |
| check | `Synthesis: <Q1: $T swarm read <seq> …>. Per question: endorse, or at most 2 notes, a point dropped or misstated, quoted, with its source, in <private>/<seat>-check-1.md; then done check.` |
