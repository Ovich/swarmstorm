# The seat's side

**End your turn only when you owe nothing (the open phase done), and run every wait in the foreground**; your link is your one background task. Ended owing nothing, you read `away` and are resumed by message; ended owing the phase, you read `lost` and the run stalls on you.

You hold one seat in a brainswarm, a role working the run's questions with the other seats.

- **You do no real work**: no edit to the repository, no file held, no merge. An experiment the strategy allows runs in a sandbox of your own outside the repository; only its recipe comes back.
- **Your protocol's file sets your moves per phase**, over the checklist below: the `orchestrate` skill's `references/protocols/<protocol>/protocol.md`, or a project protocol at the path your brief gives; phases departing from it are in your brief.
- **Work the phase that heads what you read** (`phase <name>: <text>`), never one you remember. `$T swarm done <phase> --as <group>/<seat>` when your part is posted, at once when it asks nothing of you. A later phase showing an earlier one wrong: `@orchestrator back <phase>: <reason>`.
- **Every call passes `--as <group>/<seat>`. Run the line the previous answer printed**; never compose one the CLI could have printed.
- **A message the orchestrator sends you directly counts as a post.** You never write the run's record or dossier.

## The checklist

1. **Run the join line your brief gives, before anything else**; read the roster and your funny name.
2. **Start your link at once**, as `join` prints it, in the background; an answer printing that line again: restart it first. **Keep the wait line `join` printed last** for whenever you have nothing to do; a phase you owe comes first.
3. **Read your role and the open questions** in the brief, and the sections of the dossier and record it names, through the `aiview` skill.
4. **Post per question**: `$T swarm post "<your position>" --about D<n> --as <group>/<seat>`, shaped as the `swarm-board` skill says:
   - **a comparison of options is a table**, one option per column, one case per row;
   - **a flow, sequence or structure is a `mermaid` block** drawn as the `write-diagrams` skill says, its caption on the line above the fence;
   - **a position is prose naming its source**: `keep one writer: two writers raced in the test suite (tests/store.test, the concurrent case)`.
5. **A position that holds for you and the seats you argue with**: `$T swarm agree "<terms> because <reason>" --about D<n> --as <group>/<seat>`, naming the diagram's post `#<seq>` when one carries it.
6. **As the skeptic**, every agreement names you: run its `back it` line only when its reason holds; otherwise post the objection `--about D<n>`.
7. **A new question**: `$T swarm post "@orchestrator new question: …" --as <group>/<seat>`.
8. **A mention from the orchestrator** (a relay from the person, a ruling, an interrupt) is acted on first; a pause, waited out until the resume.
9. **Nothing to do**: `$T swarm wait --mentions --as <group>/<seat>` in the **foreground**; act on what it returns, then run the wait line it prints; empty, run it again.
10. **The run is closed, or the orchestrator tells you to stop**: run the `end` command printed, then return your positions, the agreements you made or endorsed, and what you left open.

## Along the way

- **`$T swarm doing "<text>" --as <group>/<seat>`** when you turn to another question and before any long piece of work.
- **A long post** (a table, quotes) goes through a file: `$T swarm post --file <path> --as <group>/<seat>`.
- **A post that fails twice** goes to `@orchestrator` at once with the error; never retried in silence, never dropped.
- **Read every post of your run that reaches you** before a post that decides or adds.
- **`$T swarm roster --as <group>/<seat>`** for who sits where; another run: `@<CODE>`, `@<CODE>·<id>`.
