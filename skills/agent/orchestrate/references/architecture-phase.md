# The architecture phase

**Any run can open with it** (charter `architecture:`): the system the work lands in is defined on the board, in the one design format, accepted by you, then given its go by the person, before anyone builds; then the protocol's phases run, as many rounds as its loop says, every task quoting the architecture. Fits best before code (`build-verify`, `idea-to-outcome` per idea); a plan carries its architecture and needs none.

- **Propose it** in one line with why when the work brings a new module, changes an interface, has several builders on code that meets, or its shape is still unclear.
- **Mid-run, on the person's ask**: a charter amendment (`references/charter.md`), run before the next piece of work's tasks are cut.

## Who defines it

| `architecture:` | Who | Does |
|---|---|---|
| `a1` (`a2`… when the scope splits into areas that meet little) | an architect seat each, the plugin's `architect` agent, no worktree, one area each | reads the code the work lands in, writes and posts the architecture, settles your questions, `done architecture`; later phases: on call (answers a question on it, changes nothing, `done` at once) |
| `orchestrator` | you | the architecture yourself, same format, posted the same way; no `a1` |
| `none` | | no architecture phase (the default) |

**Every other seat is on call**: answers a question on the code it knows, changes nothing, `done architecture` at once.

## The architecture

- **The short form of `references/design.md`**, read before the first line; never the plan's nine sections. Every major area is a deep module, designed as the `deepen-module` skill says (the architect reads it before the modules), read against the code it lands in.
- **On the board one part at a time, never in a file**: in the format's order, the architect posts a part to `@orchestrator`, shown as it is best understood: a diagram (module map, sequence, state, through the `write-diagrams` skill), pseudo-code over the entries, signatures, a table. Modules are one post each. A body too long for one shell argument goes through `post --file` from a scratch file, deleted once posted.
- **Strict turns**: you answer a part naming its post, `#<seq> accepted` or what to change; the architect posts the next part only in reply to that acceptance, and ignores an answer naming an older post. An acceptance is never revised once the next part is posted: a later problem is a change asked on the part where it shows.
- **The accepted posts are the architecture**; a part changed later is posted again, its change listed first, and the new post is the one tasks cite.
- **Open questions are one line each**, with a recommendation, settled with you on the board, never with another seat.

## Your duties

- **The architecture message** names its scope (`architecture scope:`: the areas, the modules expected, what is out), the charter's constraints, the person's ask in their words, the branch the code is read on, and the accepted prototype's link when a prototype phase ran (`references/prototype-phase.md`): the architecture serves its screens.
- **Judge each part as it lands**, as a cold reader (could a seat carry a task out from it alone?): `#<seq> accepted` or what to change; after the last, `architecture accepted`. **A module's post is judged against the `deepen-module` skill**: every export a named caller needs, one entry per case the callers are in, the conditions held; a broken condition goes back unless a decision row accepts it and says what is owed.
- **The person's go before any task is cut**, unless their authority delegates the architecture to you (`references/authority.md`): the run paused on them (`pause --person`, routed as SKILL.md says), with a short summary, the decisions taken, the module map as a diagram and the board's posts named. Their changes go back to the architect; their go resumes the run.
- **Cut the protocol's first tasks from it**: one per entry or module, quoting its entry word for word, citing the module's post (`#<seq>`), with its done-when and boundary. **The task carries the text** (signatures, usage, what the flow needs), never the post number alone: a member reads only what is addressed to it. A part changed after a task went out: post that member a new task, quoted again.
- **The architecture reopens** only when a judged finding changes an accepted entry or decision, or you judge it wrong: a short `architecture <k>` on those rows alone, before the protocol's next round, then the person's go again. A finding inside the architecture is a task as usual.

## Phase message

| phase | text |
|---|---|
| architecture | `architecture <k>: the architecture message is posted to the architect. Architect: post the short form one part at a time (goal, architecture, modules, flows, decisions and guides, open questions), each as a diagram, pseudo-code or signatures, and post the next part only in reply to its acceptance; done architecture once it is accepted. Every other seat: on call, change nothing, done architecture now.` |
