# Setup: new machine

`$T aiview init` creates the data home, adopts an index an older install left, and prints the home, docs and sqlite paths. **Read `docs` from `status --json`** (`home`, `docs`, `sqlite`, `tool`), never assume it: `SWARMSTORM_HOME` may be set.

Nothing is built or installed by hand: `npx` fetches the package `swarmstorm` on first use. The allow rule to show the person, and what to do when `npx` fails: the `swarm-board` skill's `references/setup.md`.
