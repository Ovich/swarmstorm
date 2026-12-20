# Decisions rows

The core of every decisions table, whatever document holds it; a document adds its own columns after these, never between (a brainstorm board `Log`, a plan `Kind` and `Task`):

```text
| id | Decision | Depends on | Status | Source |
```

- **id**: `D<n>`, from `D1` in each document, never continuing another's (documents written on two branches share no counter). Cited outside its document as `<topic>#D<n>` (a plan) or `<topic>.board#D<n>` (a board), the topic the file name's slug; a task quotes its plan's bare `D<n>`. A document of an older project-wide series carries `> **Decision ids**: legacy series` under its title, and a bare `D<n>` in code resolves against it.
- **Decision**: one sentence.
- **Depends on**: the ids it rests on, or nothing.
- **Status**: `agreed` · `open` · `deferred` · `ruled (by whom)` · `for the person`.
- **Source**: `Q<n>` (a question), `#<seq>` (a board agreement), the person's words, `agent, delegated` (left to the agent), or `agent default` (never asked: status `for the person` until confirmed at approval).
