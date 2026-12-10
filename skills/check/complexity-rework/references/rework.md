# Rework

**Input**: one family's audit entry and its committed characterization tests. **Output**: commits, each leaving the build and tests green, the characterization tests never edited. **Any diff in a pinned output stops the rework**: show it; the expectation is not updated.

One family at a time; its shape from `target-shapes.md`, its form from `languages.md`.

1. **The target representation, beside the old code**, inferred from the existing source of truth (audit step 2): a narrowing helper over the existing schema or union, a typed root from the existing component schemas, a total map keyed by the existing enum. A hand-written type only where nothing exists. Consumers unchanged.
2. **Parse or normalize once, where the data enters**: one function turns the raw value into the representation, keeping today's behaviour for corrupt and unknown input (a null, a skip, the raw value kept) there. A deliberate escape hatch lives here and nowhere else.
3. **Legacy shapes normalized in that function**, with a note on when they can go; consumers see current cases only.
4. **Consumers one at a time, a commit each**: a match over the representation, a table for key-to-result, the business rules as they were; the re-parsing, casts and string compares the types made unnecessary deleted.
5. **Completeness on** (`languages.md`): a new case fails to compile, or fails a test, until handled.
6. **The characterization tests and the project's full check after every commit.**

- **A library meant to stay independent** (shared, extractable, published) never imports the application's type: its hook goes generic in the type, the application supplies it.
- **A type shared by server and client** travels by the project's existing channel (a shared package, an inferred API type). Check what the client actually receives before relying on narrowing: serialization can widen a union to `unknown`.
- **Output other things depend on** (people, another system, a model, recorded fixtures) stays byte for byte unless the person decided a change; then it is its own commit, and what was recorded against the old output is re-recorded with it.
