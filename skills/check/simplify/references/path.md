# Remove one path

**Delete, never rewrite, while the context is fresh**: the session that made the shift knows both paths; a later pass pays to rebuild that knowledge.

## The brief

**Settled before the first edit**, from the range, the work in hand or the audit entry, and written where the pass is tracked (the run's task, the plan's slice, chat). A dispatched pass gets the brief and nothing else: the file list is its context, never "look around".

- **Remove**: the old path's files and symbols.
- **Replacement**: what callers move to, and the change that introduced it.
- **Pinned by**: the tests covering behaviour that must survive; tests covering only the old path listed for deletion, each with why.
- **Scope**: the files the pass may touch, nothing outside.
- **Budget**: about 400 changed lines; past it, stop and split.

## Steps

1. Run the brief's tests, green, before touching anything.
2. Move each caller to the replacement.
3. Delete the old path and the tests listed for deletion, one commit per removed unit, its message naming what superseded it.
4. Run the project's type check, tests and unused-code finder, then `$T net-lines <base> --scope <files…>` from the repository: it prints `code -<n> +<n>`, tests apart, built bundles not counted, and any file touched outside the scope, exiting non-zero when the code did not go negative or the scope was left.

## Stop and report instead of guessing

- **A caller needs behaviour the replacement lacks**: the gap is its own change, never added in a removal diff.
- **A test fails for a reason other than the removal**: a pinned test is never adjusted; only tests listed for deletion go.
- **The budget is exceeded.**
- **The old path is reachable in a way the brief missed** (a load by string, a public export, an entry point found by convention).

**Never keep the old path behind a flag**: a flag is a third path; history keeps the old one.
