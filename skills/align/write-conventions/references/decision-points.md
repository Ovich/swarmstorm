# Decision points

**Questions, not rules**: every codebase answers them, written down or not; the rule is written in the stack's own vocabulary.

- **The tell**: the unresolved decision as it shows in a repository; harvest reads for it.
- **`[forced]`**: asked at bootstrap, the stack needing it before real code. **`[later]`**: never guessed on day one; it arrives through capture.

## A. Shapes and contracts

**1. Where does the source of truth for data shapes live? `[forced]`** A schema, a proto or OpenAPI file, structs, or nothing.
*Tell:* one field list typed by hand in two places; a field added in one, missing in the other.

**2. How does a shape cross each boundary? `[forced]`** The type flows (inference, codegen, a shared package) or is re-declared at each end; picking neither means both.
*Tell:* a hand-written interface mirroring an API response; a client type a field behind the server.

**3. What gets validated, and where? `[later]`** Trust boundaries only, or every layer.
*Tell:* a validator listing columns the schema no longer has.

## B. Placement and direction

**4. What may each layer import, and in which direction? `[forced]`**
*Tell:* an import cycle; a domain module importing the web framework; two feature folders importing each other.

**5. Where do calls to external services live? `[forced]`** A named integration layer, or wherever needed.
*Tell:* a raw `fetch` or SDK client created in business logic or a request handler.

**6. When does code become its own module or file? `[later]`** At the second caller, or at a concern with its own reason to change.
*Tell:* a `utils/` or `helpers/` grab bag; or a one-line file per function.

**7. Shared or colocated by default? `[later]`** Also: barrel re-exports or direct imports.
*Tell:* a shared module with one consumer; one helper copied into three feature folders.

## C. Granularity and naming

**8. When is a unit too big to leave alone, and when must it stay inline? `[later]`** Both halves; "split large things" alone yields single-use fragments.
*Tell:* a file everyone dreads opening; a component split into six files, five used once.

**9. What must be named, and named after what? `[later]`** After what it is or renders, not how it is built; wherever meaning would sit in a literal (a class string, a magic number, a status flag).
*Tell:* an element's classes or a condition's body must be read to know what it is.

**10. What is the domain vocabulary? `[forced]`** One concept, one word, in code, database, UI and docs.
*Tell:* `class` here, `course` there, `section` in the schema, for one thing.

## D. State, data, config

**11. How does the client get and cache server data? `[forced]`**
*Tell:* two fetching mechanisms in one app; a request bypassing the shared client and losing its types.

**12. How are schema and data migrations produced and reviewed? `[forced]` if there is a database** A generated migration misses semantic changes and backfills; its name should say the shape it leaves.
*Tell:* generator-invented names; a generated file applied unread; a column added with no backfill.

**13. Where do configuration and secrets live, and how are they typed? `[forced]`** Also: what is required at boot, what is read lazily, what a missing value does.
*Tell:* `process.env.X` read inline in three modules, each with its own fallback.

## E. Failure, evidence, and work

**14. What shape does failure take? `[later]`** Exceptions, result unions or error codes; what crosses the API boundary.
*Tell:* a function that both throws and returns `null` on failure; a stack trace reaching the client.

**15. What gets tested, at what level, and where do tests live? `[later]`** Also: what a test may touch (a real database, the network).
*Tell:* a test file next to nothing tested; tests failing in another order.

**16. How is work observed? `[later]`** Also: what carries a request id, and what is never logged (tokens, personal data), worth writing early.
*Tell:* `console.log` or `print` debugging in shipped code; a logged auth header.

**17. How is background and scheduled work run? `[later]`** Queue, cron or in-request; may a handler do slow work inline.
*Tell:* a request handler awaiting a long job; a retry with no idempotency.

## By mode

- **bootstrap**: only the `[forced]` points the stack opens (no database skips 12, a CLI skips 11); 5 to 8 rules.
- **harvest**: a tell with several instances is a rule the team follows (write it) or an inconsistency (say which way it goes, naming the files on each side).
- **capture**: the rule goes in the section of the point the decision answers.
