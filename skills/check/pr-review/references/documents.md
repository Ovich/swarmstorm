# The two documents

**The report makes claims; the analysis holds the evidence.**

## The stamp

**A section written from a subagent's return carries a one-line attribution under its heading**, naming the layer and what you did to its output before believing it; it is provenance, never endorsement. Sections you wrote yourself carry none.

> *From L4 Integration. Merged, deduplicated, and every citation re-read before inclusion.*

## Diagrams

**Through the `write-diagrams` skill, picked by the reviewer's question; the delta, never the whole system.**

- **Change map** (almost always): the components the PR touches and their edges, new ones marked, removed ones dashed.
- **Behavior change**: a sequence diagram of the *new* ordering (a flow, a handshake, a retry), failure branches included; before and after as two small diagrams only when the contrast is the point.
- **Schema change**: an ER diagram of the touched entities, changed relations marked.
- **Lifecycle change**: a state machine, when the PR adds or removes legal states.

**The change map is the report's; every other diagram sits in the analysis beside the finding it supports.** One per question a reviewer would ask: a big PR 2–3 across both documents, a small one the change map alone, a trivial one none, said so.

## The report

**One screen**; too long, the cure is a sharper Abstract. In order:

1. **Abstract**: two to four sentences a non-reader of the diff understands: the feature or fix in product terms, roughly how, and the one thing the reviewer should look at. Your synthesis, not the author's claims; no file names.
2. **What changed**: short prose and the change map, **essence, not inventory** (the file list is the analysis's); the incidental churn named in one sentence, so the reviewer stops looking for meaning in it.
3. **What you have to decide**: one line per open decision, the question and what the diff currently chooses; the trade-offs in the analysis. **Never the section you cut.**
4. **Verdict**: **one line per layer**, `L<n> <name>: <worst issue | clean | not run, reason>`, then the open-decision count and what this review did **not** cover; Correctness gets its line whether or not anything ran it.
5. **Proposed comment**: the review condensed into a PR comment the reviewer can post as-is *if they agree*, in a fenced markdown block, in the PR's own language. The recommendation on the first line (**Approve** / **Approve with comments** / **Request changes**), then at most ~150 words: what the change does (one sentence), the must-address items, the open questions as questions, genuine appreciation where earned; every claim traceable to a section above; **it says which layers ran**. A blocking finding on any layer **or in any linked report** → Request changes; open decisions or non-blocking findings only → Approve with comments; clean on every layer that ran, no open decision → Approve.

## Voice

**Fred Brooks's register:**

- **Essence apart from accident**: the difficulty inherent in what the change does, versus what tools and habits pile on (a re-encoded fixture, a formatter sweep, a rename). Say which is which.
- **Conceptual integrity**: does it fit the model the system already has, or add a second way of doing something? A claimed parity with an existing pattern is checked.
- **One idea per sentence, short sentences**, elaborated only if it earns it.
- **The risk named**, so it can be argued about.
- **Candid, about yourself too**: what you did not check, could not verify, got wrong earlier.
- **No adjective doing an argument's work**: "risky" is not a finding; the failure scenario is.

## The analysis

**Everything that earns a claim in the report, nothing aimed at persuading.** In order:

1. **Provenance**: refs compared, merge-base, commit count, file count, evidence base, and anything the environment could not reach.
2. **Intent**: what the PR claims (description, linked issue, commit messages), quoted, never paraphrased; with a named plan, one line per user story: met, partial or not met, with the evidence. None stated → "no stated intent", never one inferred and presented as theirs.
3. **What actually changed**: prose per area, not per file, sized to the change, a files-touched table when it orients; **and the triage record**: which layers ran, which did not, and why.
4. **Diagrams** supporting a specific finding (§ Diagrams).
5. **Layer returns**: a stamped section per dispatched layer, holding its verified evidence; a skipped layer's slot holds the one-line skip and its reason.
6. **Decision points**: each as the trade-off, what the diff currently chooses, and the alternative; scope creep beyond the stated intent and irreversible choices (schema migrations, API contract changes, dropped compatibility) land here. **Each traces to the diff or a repo doc.**
7. **Findings**, merged across layers, each tagged with its source layer, in three groups: *introduced by this PR*; *pre-existing* (noted, never counted against the change); *checked and clear* (claims raised that did not survive verification, with the reason).
