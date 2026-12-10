---
name: guide-deepen-module
description: "Use when the work adds a significant part of the product (a feature, a subsystem, a new kind of data) no module clearly owns. Grows the owning module or adds one deep module. Not for designing it with the person."
---

## While writing

1. **Find the module that owns the concern** and grow it behind its entry point; the default.
2. **A new module only when none owns it**, and then one deep module: its one entry point written as signatures before the code behind it.
3. **Keep inside what a caller does not need**: every type, helper and state.
4. **Every caller calls the entry point**, never past it.
5. **Which module owns it is contested, or callers already know too much**: stop and run the `deepen-module` skill.

## Ok at merge

- The work landed in as few modules as it could, none of them new without step 2.
- No new module that only forwards to another, or exposes about as much as it holds.
- Callers import the entry point alone; nothing behind it is imported from outside.
- The interface is smaller than what it hides.
