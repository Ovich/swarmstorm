# The layers: jurisdiction, the brief, the return

## Jurisdiction

**No two agents in a review hold the same question**, between layers or inside a split layer; settled before dispatch.

- **The altitude rule**: a layer owns the questions answerable at its altitude without descending. L2 never reads function bodies, L1 never reasons about deployment, L3 reads the model, not the code querying it.
- **A seam the table does not list is yours to assign before dispatch**, the winning brief saying it was assigned.
- **A defect spanning altitudes** (a transaction bug touching code, model and deploy) returns as one facet per layer, joined into one finding at merge, citing every contributing return.

| Seam | Owner | Why |
|---|---|---|
| Function in the wrong module | L2 | Placement is organisation |
| Type mirroring a DB column | L3 | The schema is the truth |
| Consumers in another repo | L4 | Blast radius owns reach |
| Race inside a function body | L1 | Visible at line altitude |
| Migration deploy/execution order | L4 | A deploy question, not a model question |
| Coverage of the stated behaviour | L5 | An intent question |
| README, catalogs, discovery surfaces | L4 | Consumed surfaces; L5 checks claims against the code, not the catalog |
| Duplicated content within one file / between files | L1 / L2 | One evidence, two altitudes: split before both find it |
| Test code quality / test placement | L1 / L2 | Tests are code at those altitudes |
| Big file: real change or churn? | You, before dispatch | Established once, handed to every brief as fact |

## The brief

**Exactly four things, in order**: where to read the diff; the layer's jurisdiction (its row of the layer table, plus any seam assigned to it); the facts already established, as facts; the output contract.

- **Establish once what two layers would both derive**, and hand it over as fact: the scope script's output (base, head, file list), the branch the sibling repos are on, whether a 300-line fixture diff is two real lines under an encoding rewrite.
- **A surface, never a suspicion**: *"Check the FK on the new collection table against how the sync deletes its parent"* is a surface; *"this is the highest-value thing in the diff"* is a hypothesis the agent spends its budget confirming.
- **More numbered surfaces than the layer's jurisdiction holds is two agents' work**: split the layer (L1 by area, on a huge diff), the sub-briefs disjoint.

## The return

- **Evidence and consequence, never severity**: ranking needs the whole picture.
- **Every finding cites the `file:line` of its evidence**, both sides where there are two.
- **"Nothing in jurisdiction" is a valid return**, recorded as such.
- **A refutation counts as much as a finding**: it becomes a *checked and clear* entry.
- **What this PR introduces apart from what it inherits**: a defect predating the branch is noted, attributed as pre-existing, told to the author, never feeding the recommendation. *"This PR does not create the exposure, it increases it"* is a third answer, for Decision points.
- **L4 searches beyond the repo under review**: the consumer in another repo or service is the one the diff never shows; the repo docs say where to look.
- **The recovery path read before pricing the damage** (a full rebuild, a scheduled job, a retry, a reconciliation pass): what survives is the case it misses, the persistent failure, the window before its next run, the state nothing re-derives.
