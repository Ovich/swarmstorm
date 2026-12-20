# Audit

## Find

**What the project already has first; a finder not installed is proposed, and run only on a yes.** In order of yield (the last two need the stack's tooling):

- **Coverage** of the whole suite, and of a real use where one can run (the stack's coverage tool or runtime profiler): code nothing runs, the one signal that also catches code a static finder thinks reached.
- **History**: `git log --since=<window> --name-only` for files untouched since the shift that replaced them; commit messages naming a replacement ("replaces", "v2", "new").
- **Names and references**: an exported or public symbol found nowhere outside its file; two modules whose names differ by a version, an `old`, `legacy` or `new` marker, or a flag choosing between paths.
- **The stack's unused-code finder**: the compiler's unused warnings first, then the ecosystem's analyzer for unused files, exports, symbols and dependencies, in its machine-readable output.
- **The module graph** (the stack's dependency analyzer, or the `dependency-graph` skill where it applies): orphan modules, modules reached only from tests.

**Reach**: each candidate checked as the `simplify` skill's `references/reach.md` says; a reached candidate is dropped.

## Families

**Grouped by cause, not by file**: one shift left one family behind. Each entry:

- **kind**: dead (no caller), superseded (callers exist, a replacement exists), duplicate (two live implementations of one concern)
- **files**, and the lines they hold
- **evidence**: the finder or coverage output, the commit that superseded it
- **pinning tests**: the tests covering behaviour that must survive, or "none", a finding (the `simplify` skill's `references/consolidate.md` characterizes it)
- **risk**: low (no caller), medium (callers move), high (behaviour differs between copies)

Ranked by lines saved over risk. The report goes where the project keeps working documents (the `aiview` skill when the collection is in use), never into the repository.
