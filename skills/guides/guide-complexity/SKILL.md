---
name: guide-complexity
description: "For agents: use when writing or changing code that branches: condition chains, a dispatch on a kind, a flag changing what a function does, deep nesting. Shapes the branching before it lands."
user-invocable: false
---

## While writing

1. **Name what varies first**: the kinds, the cases.
2. **Choose the simplest representation that makes the variation explicit**: a conditional, lookup table, handler map, type per kind, or separate functions.
3. **One level of decision per function**; extract the rest.
4. **Branching already in place is left as it is**: reworking it is a task of its own, not part of this change.

## Ok at merge

- No new chain of more than three conditions on the same value.
- No kind compared to strings in more than one place; no boolean flag parameter.
- Nesting at most two levels in the changed code.
