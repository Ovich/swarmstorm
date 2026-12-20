# Characterize

**Input**: one family's audit entry. **Output**: one commit of tests, green on the current code and committed alone before anything else changes, and the list of outputs that look wrong, shown to the person. Nothing is fixed here.

- **At the family's highest existing seam**: the function its consumers call, or the entry reaching it (a handler), in the project's own test framework; never a private helper the rework will delete.
- **Table-driven**, a row per case of the audit's "Cases today", plus: each legacy shape still in stored data; an input matching a schema but declined (the fall-through); a corrupt input (the right discriminator, a missing or wrong field); an unknown discriminator; each implicit default (the field missing, null, empty).
- **Expectations from running the old code**, never from reading it: a row written from intent pins what it should do, not what it does.
- **Exact outputs**: the full string, the status and message, the exception type and text, the null; an inline expected value over a snapshot, unless the project uses snapshots.
- **Inputs built from the real schemas or fixtures**, so every row is a case the system can meet.
- **An output that looks wrong is pinned as it is**, with a comment naming the doubt, and listed for the person.
- **A row whose output the person already decided to change** carries that decision's id in a comment, qualified by its plan (`<topic>#D<n>`): the rework edits exactly those rows.
