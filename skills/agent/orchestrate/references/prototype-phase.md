# The prototype phase

**Any run that changes a screen can open with it** (charter `prototype:`): a new screen, user story or components, or a visual rework, is prototyped through the prototype loop (`references/protocols/prototype-loop/protocol.md`) and given its go before anyone architects or builds it.

- **With the person there, the loop runs before the run opens**, from their session: the charter carries the accepted prototype's link in `prototype:`, and the run goes straight to its next phase.
- **Otherwise it is the run's first phase**, as below: the person away, or a screen that comes up **mid-run, on the person's ask** (a charter amendment, `references/charter.md`, run before that work's tasks are cut).
- **High fidelity, working**: the real design language, real states, real interactions, close to pixel-exact; never a wireframe. It is the reference the run holds the screens to: the builders build to it, the verifiers judge against it, the delivered screen matches it to the pixel.
- **Propose it** whenever the work adds or changes what a user sees, in one line with why. With an architecture phase too, the accepted prototype is one of its inputs. A swarm's short design is drawn with the proposal as usual, its screens' parts open until the go.

## Inside a run

| `prototype:` | Who prototypes |
|---|---|
| a link | nobody: accepted before the run |
| `p1` (`p2`… when the screens split into flows that share little) | a prototyper seat each, role `prototyper`, the plugin's `prototyper` agent, its screens each; a worktree its join makes stays unused |
| `orchestrator` | you, the same way; no `p1` |
| `none` | no prototype phase (the default) |

`prototype loop:` `small` (the default, several screens included), `full` when the person asked for it, or `none`: you judge alone, against the work asked and the charter's scope. **Dispatch at once only the builders whose tasks need no new screen**, those tasks posted beside this phase; the others, and the verifiers, after the go, never to wait through it.

1. **The mandate and the frame are settled in the proposal**, with the person; you never ask them for it. You keep the loop's record, the person's words in it, and p1's brief names its path.
2. **Each round is a phase for p1 alone**, `phase prototype-<k> --for p1`: it builds, posts its link `@orchestrator`, `done prototype-<k>`, and is resumed for the next.
3. **The critics hold no seat and join no board**, where a fresh visitor would read the others' posts: you dispatch them between two rounds, on the loop's own files for them, and they return to you.
4. **The judged table goes on the board**, `@p1`, as the next round's opening.
5. **The go**, with what the loop says it holds. The person present: the run paused on them (`pause --person`, routed as SKILL.md says). Away: the session's when their mandate names the prototype's go, which holding the `ui-ux-designer` role does not; else it waits for them, no pause, the tasks that need no new screen going on. When every task needs one, the run waits there: said to the person before they leave (`references/authority.md`, *Presence*).

## Hand it on

**The link goes** into the architecture message when there is one (`references/architecture-phase.md`); into every task touching a screen, with the screen and state it builds and its done-when (`matches the prototype's <screen> · <state>`); and into every verify message, as what the verifier compares the built screens to: side by side, state by state, at the widths the prototype shows, layout, spacing, type and colour to the pixel. A difference is a finding, unless the person accepted it. **The prototype's scope line goes with the link, word for word**: outside it the spec is the app as it is, so the builder changes nothing there, and the verifier compares that part to the app before the change, never to the prototype; a feature lost there is a finding.

**It reopens** only when a judged finding changes what a screen shows or how it flows: a short `prototype-<k>` on those screens alone, then the person's go again.

## Phase message

| phase | text |
|---|---|
| prototype-`<k>` | `prototype-<k> (<scope>): <the frame, or the judged list> is posted to p1. p1: prototype through the design-prototype skill, post the link @orchestrator with what is rough and what you doubt, then done prototype-<k>; you are resumed for the next round.` |
