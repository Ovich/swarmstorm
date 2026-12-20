# The ladder

**Six rungs, highest first: a finding takes the first whose criterion it meets**, and the report says, for each rung above the one taken, which criterion failed.

## 1. Impossible by design

- **Criterion**: one decision is made in more than one place, or a state exists that should not, and one module, type or generator can hold it instead.
- **Artefacts**: a module that is the single owner ("one session module decides where a person is sent, the guards ask it"); a type leaving no room for the wrong value (a branded id, a discriminated union, a `never` in the switch); a generator or template the file is made from (a schematic, a scaffold command); a boundary the wrong thing cannot cross (a mock that is a handler mounted on a route, so the client has no branch for it). The design change goes through a board and the plan after it: this skill drafts the paragraph the board opens on.
- **Remains with a human**: nothing, when the module is the only way.
- **Tell**: "one place", "a service", "a module", "not in here", "shall be encapsulated".

## 2. A tool

- **Criterion**: a property of the text a parser sees (a name, a pattern, an import, a shape, a type), failing on the laptop before the commit, no test written.
- **Artefacts**: a linter rule, built in or custom (Biome, ESLint, Ruff, Clippy, a `no-restricted-imports` list); a type checker flag, or a type making the misuse a type error; a formatter setting.
- **Remains**: the exceptions, marked by the tool's own disable comment, read by a reviewer.
- **Tell**: the comment could be a regular expression or a type: "rename to", "don't import x from y", "this should be readonly".

## 3. A test in CI

- **Criterion**: a property of the tree a script can walk and a parser cannot (a file that must sit beside another, a class named after its selector, a folder that must not hold a kind of module, a route that must have a test), failing the push.
- **Artefacts**: a convention test in the repository's existing folder for them (`tests/conventions/<finding>.test.ts`), reading the tree and asserting the property, one message per violation naming the file; red on the existing violations first, the pull request adding it fixing them.
- **Remains**: what the test cannot express, said in its header.
- **Tell**: where something lives, or what it is named relative to something else.

## 4. A rule in the conventions file

- **Criterion**: judgment a reviewer can still point at (the five filters of the `write-conventions` skill), and no rung above admits it.
- **Artefact**: the rule in that skill's shape and placement, its cost line the occurrences this report counted.
- **Remains**: everything; a rule is read after the code is written. Taken only when the rungs above were refused, the report saying why.
- **Tell**: "we prefer", "in this codebase", "always ask before".

## 5. The skill or brief that produced the code

- **Criterion**: an agent wrote the reviewed code, and would have done otherwise had its skill or task said so; it recurs because every run starts from the same text.
- **Artefacts**: one sentence in the skill's body, in its collection's shape; or a line in the task shape (the `orchestrate` skill's `references/tasks.md`); or a row in the plan's register every task quotes. Proposed with the skill named, written on the yes: a skill is shared beyond this repository.
- **Remains**: the next run's result, read once.
- **Tell**: the same comment on the first pull request of every plan, or on every task of one plan.

## 6. Stays a review comment

- **Criterion**: it depends on what the person knows and the code does not (a product decision, a taste, a judgment about a user); no rung above admits it, and a rule would only say "ask".
- **Artefact**: a line in the report naming it, so it is not proposed again; optionally a rule saying whom to ask.
- **Tell**: the reply was a conversation, not a "done".

## Two rungs

**A finding often takes 1 and 3**: the design change removes the class, the convention test keeps the tree from growing a second way. Say both and the order: the test is written red before the design change lands, so the change is measured.
