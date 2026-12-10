# The docs phase

**Any run that changes the repository can add it, whatever its protocol** (charter `docs:`; a built-in protocol, a project's `protocol-<name>`, a plan run): the repository's existing documents brought in line with what the run changed, once that work has settled. It depends on no other phase. **Existing documents only**: it never creates one and never edits the conventions files (`AGENTS.md`, `CLAUDE.md`, the file the `write-conventions` skill keeps); a rule there that the run contradicts is a pause to the person, the rule and the change quoted.

## Proposing it

**You check it once, before proposing the run**, and again for each new piece of work a run on call takes: does the work asked (the person's ask, the plan's slices, the tasks foreseen) add, remove, rename or change one of these, **the trigger list**, also the one the inventory reads:

- a CLI command, subcommand or option, or its output;
- a configuration key, an environment variable, a default;
- a public interface: an exported function or type, a route, a file or message format;
- a setup or install step, a dependency the user installs;
- a behaviour the user sees: an error, a limit, what a command does.

- **A match is proposed with its evidence**, in the proposal's `docs:` line: what the work changes and, when its name is already known, the document that shows it, found by one search of the repository's documents for that name, one per run, never per task (`docs: end · proposed: the work renames --port, the README's Usage shows it`). **No match, no proposal**: `docs: none` stands without a word. The person decides either way.
- **Mid-run, on the person's ask**: a charter amendment (`references/charter.md`); in a run whose work arrives as it goes, a new piece of work matching the trigger list is the moment to propose it.
- **Left at `none` without the person declining it**, the stale documents the reports named are offered once, before the close, in one line: "Bring `<the documents>` in line before closing? One task per document. Or close now."

## When

| `docs:` | Runs |
|---|---|
| `end` | once, when the run's work has settled: after its last merge, and after its last verify and simplify phase when it has them, before the run closes |
| `after-<phase>` | after each pass of the phase the protocol names (`after-build`), for a long or looping run; `end` then needs no pass of its own unless a later phase changed what the documents show |
| `none` | no docs phase (the default) |

**Its place follows from the rule, in any protocol**: after whatever last changes what the documents describe (a build, a fix, a simplify), before whatever only reads it.

## The phase

1. **Inventory**: one read-only task to one seat. From the run's range `<base>..<head>` (its diff, its commit messages, the stale documents the reports named), list what a document might describe, as the trigger list says; search the repository's documents for each, leaving out generated and vendored files and the conventions files. Posted to you as one table: document, section, what is stale, the change that made it so.
2. **Choose**: judge the rows. A row that would need a new document is no task: kept for the close, offered there once through the `technical-writing` skill.
3. **Update**: **one task per document**, never per code task (a shared document edited in parallel, or updated by one task and staled by the next), to the builder who knows that area, as `references/tasks.md` says; its files that document alone, never code, rewritten whole so it reads as one. Tasks on different documents run at once. The done-when is read-only: each command and option the updated section shows matches the CLI's own `--help` or the code that defines it. No document command is run to prove it (one that serves never exits, takes a port, or writes to the person's data); what must be seen running is a verifier's step, on its own instance.
4. **Summary**, once the phase closes, on the board and in the run's report: one row per document (what changed, its commit), what was left and why, and what no document describes.

**Every seat without a task is on call**: answers a question on the code it knows, changes nothing, `done docs` at once.

## Phase message

| phase | text |
|---|---|
| docs inventory | `docs <k>: the seat named lists what the run's range <base>..<head> changed that a document may describe, searches the repository's documents for it (never AGENTS.md or CLAUDE.md), and posts the table; done docs.` |
| docs update | `docs <k>: each builder named brings the one document in its task in line with the merged code, nothing else; merge, report, done docs.` |
