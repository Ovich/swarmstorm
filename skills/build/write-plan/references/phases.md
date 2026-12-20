# Phases and seats

**Every plan runs on the swarm board, N seats phase by phase**; the fields are asked as
`references/mandate.md` says, the tracker drawn as `references/tracker.md` says.

## The seats

- **N seats, `seat1` … `seat<N>`, plus the validator when the person wants one.** N is the
  mandate's `seats:`, sized as the `propose-run` skill says (usually 3 to 6, 2 for a small plan);
  the person's number wins, the tasks re-cut to it.
- **A seat is a place in the run, not an agent**: what its member learned reaches the next phase
  through the board's thread and its report.

## The phases

- **A phase exists only where work must wait for other work merged** (a contract, a move, a schema
  the rest builds on; the tests once the code stands); work that can run together is one phase.
  Most plans need one to three. **Derive them** by naming, for each piece of work, the merged work
  it cannot start without; that alone puts it in a later phase.
- **A phase of one seat is still a phase**, on the board, never run outside it.
- **A phase is seats working, nothing else.** A run of the person's (a gate, a trial) is a `👤`
  step, work of yours (a baseline, a check) an orchestrator step; neither is added unless the
  person asks, offered with its cost.
- **Every seat works in every phase, one task each**, a special seat's phase excepted: at most N
  tasks. **A phase with fewer tasks than seats is said to the person**, with why and the offer to
  merge or shrink it.
- **A special seat runs alone in its own phase** (the validator, a reviewer of every merge), its
  role the mandate's, in the person's words.
- **Each phase names every seat's role and area**, one line each (builder of the api, tests of the
  store, reviewer of another seat's merge); a role may change from phase to phase.
- **The riskiest unknown goes in the first phase.**
- **No task is written with the plan**: each phase's tasks are posted at its open, as the
  `orchestrate` skill's `references/tasks.md` says.

## The validator

**On with the mandate's `verify:`**: the plan runs the `orchestrate` skill's build-verify protocol,
its phases the builds, the validator its verifier.

- **A building phase before a verify ends on a feature checkable end to end**, never a layer (the
  api without its screen), its goal naming that feature.
- **The plan names, per verify, what to validate**: the feature, the stories or screens to walk,
  what counts as a blocker. The verify phase, its findings and the cut they decide are the protocol's.
