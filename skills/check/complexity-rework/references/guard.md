# Guard

**Input**: the audit's families, reworked or not. **Output**: configuration and a check in the repository, and a convention proposed, written into the conventions file only on the person's yes.

**Read the configuration first**, following what it extends (a shared base, a strictest preset): a guard already on is confirmed, not proposed. Propose this skill's limit, never another number. Cheapest first, as the project's tooling allows:

1. **A complexity limit in the linter the project already runs** (the rule per language: `languages.md`), a gate per measure on SKILL.md's bands, fail blocking, review listed: cyclomatic at 10 where the linter measures it, cognitive at 10 where only that is offered. A warning while families are open; count the functions above it; then ratchet: an error on changed files, then everywhere, the limit lowered as families land. An exception is named inline with its reason, never a raised limit.
2. **Exhaustiveness** in the language's form (`languages.md`), plus the compiler's flag against silent fall-through where one exists.
3. **A check for the family's own pattern**, a test or lint rule failing on the fingerprint the audit found (two parse attempts on one value in one function, a discriminator compared to a string literal outside the parsing module, a cast to a hand-written shape of a known type), scoped to where it must not appear, the one boundary module allowed.
4. **A written convention**, on the person's yes: untyped data parsed once at the boundary into a type inferred from its source of truth, consumers matching exhaustively, no second hand-written type for data that has one; worded in the project's own names, with the check that holds it.
5. **A gate blocking a merge**, when the person wants one: a check in the project's own suite (laptop and CI run the same) comparing the linter's findings with a committed baseline of today's functions over the limit, failing on a new one or one grown worse; the baseline only shrinks. It blocks only once it is a required status in branch protection: say so, and say when the hosting plan or CI does not allow it.

**Report** what was added, the count above the limit today on the audit's scope and on the whole repository, each function named (raise the linter's output cap to count them all), and the ratchet's next step.
